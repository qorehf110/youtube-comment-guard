from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from uuid import UUID


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None


class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    youtube_channel_id: Optional[str] = None
    youtube_connected: bool = False
    subscription_plan: str
    credits: int
    created_at: datetime

    class Config:
        from_attributes = True


class YouTubeAuthURL(BaseModel):
    auth_url: str


class PasswordChange(BaseModel):
    current_password: str
    new_password: str
