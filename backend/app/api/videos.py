from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional
from uuid import UUID
from datetime import datetime

from app.dependencies import (
    get_supabase,
    get_auth_service,
    get_youtube_service,
    get_current_user,
    get_current_user_with_youtube,
    get_comment_analyzer,
)
from app.services.auth_service import AuthService
from app.services.youtube_service import YouTubeService
from app.services.comment_analyzer import CommentAnalyzer
from app.schemas.auth import UserResponse
from app.schemas.video import (
    VideoResponse,
    VideoListResponse,
    FilterCriteriaUpdate,
    MonitoringUpdate,
    VideoSyncResponse,
)
from app.schemas.comment import AnalyzeCommentsResponse

router = APIRouter()


@router.get("", response_model=VideoListResponse)
async def list_videos(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: UserResponse = Depends(get_current_user_with_youtube),
    supabase=Depends(get_supabase),
):
    """Get list of videos for the current user's channel"""
    offset = (page - 1) * page_size

    # Get total count
    count_result = supabase.table("videos").select(
        "*", count="exact"
    ).eq("user_id", str(current_user.id)).execute()

    total = count_result.count or 0

    # Get paginated videos
    result = supabase.table("videos").select("*").eq(
        "user_id", str(current_user.id)
    ).order("created_at", desc=True).range(offset, offset + page_size - 1).execute()

    videos = []
    for v in result.data:
        videos.append(VideoResponse(
            id=v["id"],
            youtube_video_id=v["youtube_video_id"],
            title=v.get("title"),
            thumbnail_url=v.get("thumbnail_url"),
            filter_criteria=v.get("filter_criteria"),
            is_monitoring=v.get("is_monitoring", False),
            last_checked_at=v.get("last_checked_at"),
            created_at=v["created_at"],
        ))

    return VideoListResponse(
        videos=videos,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/sync", response_model=VideoSyncResponse)
async def sync_videos(
    current_user: UserResponse = Depends(get_current_user_with_youtube),
    auth_service: AuthService = Depends(get_auth_service),
    youtube_service: YouTubeService = Depends(get_youtube_service),
    supabase=Depends(get_supabase),
):
    """Sync videos from YouTube channel"""
    # Get user's YouTube tokens
    tokens = await auth_service.get_user_youtube_tokens(current_user.id)
    if not tokens:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="YouTube not connected",
        )

    # Fetch videos from YouTube
    youtube_videos = await youtube_service.get_channel_videos(
        access_token=tokens["youtube_access_token"],
        refresh_token=tokens["youtube_refresh_token"],
        max_results=50,
    )

    new_count = 0
    updated_count = 0

    for video in youtube_videos:
        # Check if video exists
        existing = supabase.table("videos").select("id").eq(
            "user_id", str(current_user.id)
        ).eq("youtube_video_id", video["youtube_video_id"]).execute()

        if existing.data:
            # Update existing video
            supabase.table("videos").update({
                "title": video["title"],
                "thumbnail_url": video["thumbnail_url"],
                "updated_at": datetime.utcnow().isoformat(),
            }).eq("id", existing.data[0]["id"]).execute()
            updated_count += 1
        else:
            # Insert new video
            supabase.table("videos").insert({
                "user_id": str(current_user.id),
                "youtube_video_id": video["youtube_video_id"],
                "title": video["title"],
                "thumbnail_url": video["thumbnail_url"],
                "is_monitoring": False,
            }).execute()
            new_count += 1

    return VideoSyncResponse(
        synced_count=len(youtube_videos),
        new_videos=new_count,
        updated_videos=updated_count,
    )


@router.get("/{video_id}", response_model=VideoResponse)
async def get_video(
    video_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
    comment_analyzer: CommentAnalyzer = Depends(get_comment_analyzer),
):
    """Get a specific video's details"""
    result = supabase.table("videos").select("*").eq(
        "id", str(video_id)
    ).eq("user_id", str(current_user.id)).execute()

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found",
        )

    video = result.data[0]

    # Get comment stats
    comment_stats = await comment_analyzer.get_video_comment_stats(video_id)

    return VideoResponse(
        id=video["id"],
        youtube_video_id=video["youtube_video_id"],
        title=video.get("title"),
        thumbnail_url=video.get("thumbnail_url"),
        filter_criteria=video.get("filter_criteria"),
        is_monitoring=video.get("is_monitoring", False),
        last_checked_at=video.get("last_checked_at"),
        comment_stats=comment_stats,
        created_at=video["created_at"],
    )


@router.put("/{video_id}/criteria", response_model=VideoResponse)
async def update_filter_criteria(
    video_id: UUID,
    data: FilterCriteriaUpdate,
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Update the filter criteria for a video"""
    # Verify ownership
    existing = supabase.table("videos").select("id").eq(
        "id", str(video_id)
    ).eq("user_id", str(current_user.id)).execute()

    if not existing.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found",
        )

    # Update criteria
    result = supabase.table("videos").update({
        "filter_criteria": data.filter_criteria,
        "updated_at": datetime.utcnow().isoformat(),
    }).eq("id", str(video_id)).execute()

    video = result.data[0]

    return VideoResponse(
        id=video["id"],
        youtube_video_id=video["youtube_video_id"],
        title=video.get("title"),
        thumbnail_url=video.get("thumbnail_url"),
        filter_criteria=video.get("filter_criteria"),
        is_monitoring=video.get("is_monitoring", False),
        last_checked_at=video.get("last_checked_at"),
        created_at=video["created_at"],
    )


@router.put("/{video_id}/monitoring", response_model=VideoResponse)
async def update_monitoring(
    video_id: UUID,
    data: MonitoringUpdate,
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Turn monitoring on/off for a video"""
    # Verify ownership
    existing = supabase.table("videos").select("*").eq(
        "id", str(video_id)
    ).eq("user_id", str(current_user.id)).execute()

    if not existing.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found",
        )

    # Check if filter criteria is set when enabling monitoring
    if data.is_monitoring and not existing.data[0].get("filter_criteria"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please set filter criteria before enabling monitoring",
        )

    # Update monitoring status
    result = supabase.table("videos").update({
        "is_monitoring": data.is_monitoring,
        "updated_at": datetime.utcnow().isoformat(),
    }).eq("id", str(video_id)).execute()

    video = result.data[0]

    return VideoResponse(
        id=video["id"],
        youtube_video_id=video["youtube_video_id"],
        title=video.get("title"),
        thumbnail_url=video.get("thumbnail_url"),
        filter_criteria=video.get("filter_criteria"),
        is_monitoring=video.get("is_monitoring", False),
        last_checked_at=video.get("last_checked_at"),
        created_at=video["created_at"],
    )


@router.post("/{video_id}/analyze", response_model=AnalyzeCommentsResponse)
async def analyze_video_comments(
    video_id: UUID,
    current_user: UserResponse = Depends(get_current_user_with_youtube),
    comment_analyzer: CommentAnalyzer = Depends(get_comment_analyzer),
):
    """Manually trigger comment analysis for a video"""
    try:
        result = await comment_analyzer.analyze_video_comments(
            user_id=current_user.id,
            video_id=video_id,
            max_comments=100,
        )
        return AnalyzeCommentsResponse(**result)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
