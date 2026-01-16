from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID
from jose import JWTError, jwt
import bcrypt
from supabase import Client

from app.config import get_settings
from app.schemas.auth import UserCreate, Token, TokenData, UserResponse

settings = get_settings()


class AuthService:
    def __init__(self, supabase: Client):
        self.supabase = supabase

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        return bcrypt.checkpw(
            plain_password.encode('utf-8'),
            hashed_password.encode('utf-8')
        )

    def get_password_hash(self, password: str) -> str:
        return bcrypt.hashpw(
            password.encode('utf-8'),
            bcrypt.gensalt()
        ).decode('utf-8')

    def create_access_token(self, data: dict, expires_delta: Optional[timedelta] = None) -> str:
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.jwt_access_token_expire_minutes)
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(
            to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
        )
        return encoded_jwt

    def decode_token(self, token: str) -> Optional[TokenData]:
        try:
            payload = jwt.decode(
                token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
            )
            user_id: str = payload.get("sub")
            if user_id is None:
                return None
            return TokenData(user_id=user_id)
        except JWTError:
            return None

    async def register(self, user_data: UserCreate) -> Optional[UserResponse]:
        # Check if user exists
        existing = self.supabase.table("users").select("id").eq("email", user_data.email).execute()
        if existing.data:
            return None

        # Create new user
        password_hash = self.get_password_hash(user_data.password)
        result = self.supabase.table("users").insert({
            "email": user_data.email,
            "password_hash": password_hash,
            "subscription_plan": "free",
            "credits": 1000,
        }).execute()

        if result.data:
            user = result.data[0]
            return UserResponse(
                id=user["id"],
                email=user["email"],
                youtube_channel_id=user.get("youtube_channel_id"),
                youtube_connected=user.get("youtube_access_token") is not None,
                subscription_plan=user["subscription_plan"],
                credits=user["credits"],
                created_at=user["created_at"],
            )
        return None

    async def authenticate(self, email: str, password: str) -> Optional[dict]:
        result = self.supabase.table("users").select("*").eq("email", email).execute()
        if not result.data:
            return None

        user = result.data[0]
        if not self.verify_password(password, user["password_hash"]):
            return None

        access_token = self.create_access_token(data={"sub": str(user["id"])})
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": UserResponse(
                id=user["id"],
                email=user["email"],
                youtube_channel_id=user.get("youtube_channel_id"),
                youtube_connected=user.get("youtube_access_token") is not None,
                subscription_plan=user["subscription_plan"],
                credits=user["credits"],
                created_at=user["created_at"],
            ),
        }

    async def get_user_by_id(self, user_id: UUID) -> Optional[UserResponse]:
        result = self.supabase.table("users").select("*").eq("id", str(user_id)).execute()
        if not result.data:
            return None

        user = result.data[0]
        return UserResponse(
            id=user["id"],
            email=user["email"],
            youtube_channel_id=user.get("youtube_channel_id"),
            youtube_connected=user.get("youtube_access_token") is not None,
            subscription_plan=user["subscription_plan"],
            credits=user["credits"],
            created_at=user["created_at"],
        )

    async def update_youtube_tokens(
        self,
        user_id: UUID,
        channel_id: str,
        access_token: str,
        refresh_token: str,
        expires_at: datetime,
    ) -> bool:
        result = self.supabase.table("users").update({
            "youtube_channel_id": channel_id,
            "youtube_access_token": access_token,
            "youtube_refresh_token": refresh_token,
            "youtube_token_expires_at": expires_at.isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", str(user_id)).execute()

        return bool(result.data)

    async def get_user_youtube_tokens(self, user_id: UUID) -> Optional[dict]:
        result = self.supabase.table("users").select(
            "youtube_access_token, youtube_refresh_token, youtube_token_expires_at"
        ).eq("id", str(user_id)).execute()

        if not result.data or not result.data[0].get("youtube_access_token"):
            return None

        return result.data[0]

    async def deduct_credits(self, user_id: UUID, amount: int) -> bool:
        # Get current credits
        result = self.supabase.table("users").select("credits").eq("id", str(user_id)).execute()
        if not result.data:
            return False

        current_credits = result.data[0]["credits"]
        if current_credits < amount:
            return False

        # Deduct credits
        update_result = self.supabase.table("users").update({
            "credits": current_credits - amount,
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", str(user_id)).execute()

        return bool(update_result.data)

    async def change_password(self, user_id: UUID, current_password: str, new_password: str) -> bool:
        # Get user with password hash
        result = self.supabase.table("users").select("password_hash").eq("id", str(user_id)).execute()
        if not result.data:
            return False

        # Verify current password
        if not self.verify_password(current_password, result.data[0]["password_hash"]):
            return False

        # Update to new password
        new_hash = self.get_password_hash(new_password)
        update_result = self.supabase.table("users").update({
            "password_hash": new_hash,
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", str(user_id)).execute()

        return bool(update_result.data)
