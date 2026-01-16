from typing import Optional
from uuid import UUID
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from supabase import create_client, Client

from app.config import get_settings
from app.services.auth_service import AuthService
from app.services.youtube_service import YouTubeService
from app.services.claude_service import ClaudeService
from app.services.comment_analyzer import CommentAnalyzer
from app.schemas.auth import UserResponse

settings = get_settings()
security = HTTPBearer()


def get_supabase() -> Client:
    """Get Supabase client"""
    return create_client(settings.supabase_url, settings.supabase_service_key)


def get_auth_service(supabase: Client = Depends(get_supabase)) -> AuthService:
    """Get AuthService instance"""
    return AuthService(supabase)


def get_youtube_service() -> YouTubeService:
    """Get YouTubeService instance"""
    return YouTubeService()


def get_claude_service() -> ClaudeService:
    """Get ClaudeService instance"""
    return ClaudeService()


def get_comment_analyzer(
    supabase: Client = Depends(get_supabase),
    youtube_service: YouTubeService = Depends(get_youtube_service),
    claude_service: ClaudeService = Depends(get_claude_service),
    auth_service: AuthService = Depends(get_auth_service),
) -> CommentAnalyzer:
    """Get CommentAnalyzer instance"""
    return CommentAnalyzer(
        supabase=supabase,
        youtube_service=youtube_service,
        claude_service=claude_service,
        auth_service=auth_service,
    )


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    auth_service: AuthService = Depends(get_auth_service),
) -> UserResponse:
    """Get current authenticated user from JWT token"""
    token_data = auth_service.decode_token(credentials.credentials)

    if token_data is None or token_data.user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = await auth_service.get_user_by_id(UUID(token_data.user_id))

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


async def get_current_user_with_youtube(
    current_user: UserResponse = Depends(get_current_user),
) -> UserResponse:
    """Get current user and verify YouTube is connected"""
    if not current_user.youtube_connected:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="YouTube account not connected",
        )
    return current_user
