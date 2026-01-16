from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from uuid import UUID


class User(BaseModel):
    id: UUID
    email: EmailStr
    youtube_channel_id: Optional[str] = None
    youtube_access_token: Optional[str] = None
    youtube_refresh_token: Optional[str] = None
    youtube_token_expires_at: Optional[datetime] = None
    subscription_plan: str = "free"
    credits: int = 1000
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class UserInDB(User):
    password_hash: str
