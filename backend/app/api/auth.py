from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import RedirectResponse
from uuid import uuid4

from app.config import get_settings
from app.dependencies import (
    get_auth_service,
    get_youtube_service,
    get_current_user,
    get_supabase,
)
from app.services.auth_service import AuthService
from app.services.youtube_service import YouTubeService
from app.schemas.auth import UserCreate, UserLogin, Token, UserResponse, YouTubeAuthURL, PasswordChange

settings = get_settings()
router = APIRouter()

# In-memory store for OAuth state (use Redis in production)
oauth_states = {}


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    auth_service: AuthService = Depends(get_auth_service),
):
    """Register a new user account"""
    user = await auth_service.register(user_data)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    return user


@router.post("/login")
async def login(
    user_data: UserLogin,
    auth_service: AuthService = Depends(get_auth_service),
):
    """Login with email and password"""
    result = await auth_service.authenticate(user_data.email, user_data.password)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return result


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    """Get current user information"""
    return current_user


@router.get("/youtube", response_model=YouTubeAuthURL)
async def youtube_auth(
    current_user: UserResponse = Depends(get_current_user),
    youtube_service: YouTubeService = Depends(get_youtube_service),
):
    """Get YouTube OAuth authorization URL"""
    state = str(uuid4())
    oauth_states[state] = str(current_user.id)

    auth_url = youtube_service.get_auth_url(state)
    return YouTubeAuthURL(auth_url=auth_url)


@router.get("/youtube/callback")
async def youtube_callback(
    code: str,
    state: str,
    auth_service: AuthService = Depends(get_auth_service),
    youtube_service: YouTubeService = Depends(get_youtube_service),
):
    """Handle YouTube OAuth callback"""
    # Verify state
    user_id = oauth_states.pop(state, None)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OAuth state",
        )

    # Exchange code for tokens
    try:
        tokens = youtube_service.exchange_code(code)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to exchange code: {str(e)}",
        )

    # Get channel info
    channel_info = await youtube_service.get_channel_info(
        tokens["access_token"],
        tokens["refresh_token"],
    )

    if not channel_info:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to get YouTube channel info",
        )

    # Save tokens to user
    from uuid import UUID
    await auth_service.update_youtube_tokens(
        user_id=UUID(user_id),
        channel_id=channel_info["channel_id"],
        access_token=tokens["access_token"],
        refresh_token=tokens["refresh_token"],
        expires_at=tokens["expires_at"],
    )

    # Redirect to frontend
    return RedirectResponse(
        url=f"{settings.frontend_url}/dashboard?youtube_connected=true"
    )


@router.post("/youtube/disconnect")
async def disconnect_youtube(
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Disconnect YouTube account"""
    from datetime import datetime

    supabase.table("users").update({
        "youtube_channel_id": None,
        "youtube_access_token": None,
        "youtube_refresh_token": None,
        "youtube_token_expires_at": None,
        "updated_at": datetime.utcnow().isoformat(),
    }).eq("id", str(current_user.id)).execute()

    return {"message": "YouTube disconnected successfully"}


@router.post("/change-password")
async def change_password(
    password_data: PasswordChange,
    current_user: UserResponse = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service),
):
    """Change user password"""
    if len(password_data.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 8 characters",
        )

    success = await auth_service.change_password(
        user_id=current_user.id,
        current_password=password_data.current_password,
        new_password=password_data.new_password,
    )

    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    return {"message": "Password changed successfully"}
