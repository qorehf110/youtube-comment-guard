from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models.comment import CommentStatus, CommentCategory


class CommentResponse(BaseModel):
    id: UUID
    video_id: UUID
    youtube_comment_id: str
    content: Optional[str] = None
    author_name: Optional[str] = None
    deletion_score: Optional[int] = None
    status: CommentStatus
    ai_reason: Optional[str] = None
    ai_category: Optional[CommentCategory] = None
    processed_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class CommentListResponse(BaseModel):
    comments: List[CommentResponse]
    total: int
    page: int
    page_size: int


class CommentAnalysisResult(BaseModel):
    comment_id: str
    deletion_score: int
    reason: str
    category: CommentCategory


class BulkDeleteRequest(BaseModel):
    comment_ids: List[UUID]


class BulkDeleteResponse(BaseModel):
    deleted_count: int
    failed_count: int
    failed_ids: List[UUID]


class AnalyzeCommentsRequest(BaseModel):
    """Request to analyze comments for a specific video"""
    video_id: UUID


class AnalyzeCommentsResponse(BaseModel):
    analyzed_count: int
    deleted_count: int
    held_count: int
    kept_count: int
    credits_used: int
