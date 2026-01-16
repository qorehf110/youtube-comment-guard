from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class VideoResponse(BaseModel):
    id: UUID
    youtube_video_id: str
    title: Optional[str] = None
    thumbnail_url: Optional[str] = None
    filter_criteria: Optional[str] = None
    is_monitoring: bool
    last_checked_at: Optional[datetime] = None
    comment_stats: Optional[dict] = None
    created_at: datetime

    class Config:
        from_attributes = True


class VideoListResponse(BaseModel):
    videos: List[VideoResponse]
    total: int
    page: int
    page_size: int


class FilterCriteriaUpdate(BaseModel):
    filter_criteria: str


class MonitoringUpdate(BaseModel):
    is_monitoring: bool


class VideoSyncRequest(BaseModel):
    """Request to sync videos from YouTube"""
    pass


class VideoSyncResponse(BaseModel):
    synced_count: int
    new_videos: int
    updated_videos: int
