from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class Video(BaseModel):
    id: UUID
    user_id: UUID
    youtube_video_id: str
    title: Optional[str] = None
    thumbnail_url: Optional[str] = None
    filter_criteria: Optional[str] = None
    is_monitoring: bool = False
    last_checked_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
