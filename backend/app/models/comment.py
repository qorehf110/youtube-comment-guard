from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID
from enum import Enum


class CommentStatus(str, Enum):
    PENDING = "pending"
    DELETED = "deleted"
    HELD = "held"
    KEPT = "kept"


class CommentCategory(str, Enum):
    HATE = "hate"
    SPAM = "spam"
    IRRELEVANT = "irrelevant"
    SAFE = "safe"


class Comment(BaseModel):
    id: UUID
    video_id: UUID
    youtube_comment_id: str
    content: Optional[str] = None
    author_name: Optional[str] = None
    author_channel_id: Optional[str] = None
    deletion_score: Optional[int] = None
    status: CommentStatus = CommentStatus.PENDING
    ai_reason: Optional[str] = None
    ai_category: Optional[CommentCategory] = None
    processed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True
