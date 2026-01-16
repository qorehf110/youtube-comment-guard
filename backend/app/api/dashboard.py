from fastapi import APIRouter, Depends, Query
from typing import List
from datetime import datetime, timedelta

from app.dependencies import get_supabase, get_current_user
from app.schemas.auth import UserResponse

router = APIRouter()


@router.get("/stats")
async def get_dashboard_stats(
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get overall dashboard statistics"""
    # Get user's videos
    videos_result = supabase.table("videos").select(
        "id, is_monitoring", count="exact"
    ).eq("user_id", str(current_user.id)).execute()

    total_videos = videos_result.count or 0
    monitoring_videos = sum(1 for v in videos_result.data if v.get("is_monitoring"))

    video_ids = [v["id"] for v in videos_result.data] if videos_result.data else []

    # Get comment stats
    if video_ids:
        comments_result = supabase.table("comments").select(
            "status", count="exact"
        ).in_("video_id", video_ids).execute()

        total_comments = comments_result.count or 0

        # Count by status
        status_counts = {"deleted": 0, "held": 0, "kept": 0, "pending": 0}
        for c in comments_result.data:
            status = c.get("status", "pending")
            if status in status_counts:
                status_counts[status] += 1
    else:
        total_comments = 0
        status_counts = {"deleted": 0, "held": 0, "kept": 0, "pending": 0}

    return {
        "videos": {
            "total": total_videos,
            "monitoring": monitoring_videos,
        },
        "comments": {
            "total": total_comments,
            "deleted": status_counts["deleted"],
            "held": status_counts["held"],
            "kept": status_counts["kept"],
            "pending": status_counts["pending"],
        },
        "user": {
            "credits": current_user.credits,
            "subscription_plan": current_user.subscription_plan,
            "youtube_connected": current_user.youtube_connected,
        },
    }


@router.get("/recent-activity")
async def get_recent_activity(
    limit: int = Query(10, ge=1, le=50),
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get recent comment processing activity"""
    # Get user's videos
    videos_result = supabase.table("videos").select("id, title").eq(
        "user_id", str(current_user.id)
    ).execute()

    if not videos_result.data:
        return {"activities": []}

    video_ids = [v["id"] for v in videos_result.data]
    video_titles = {v["id"]: v.get("title", "Unknown") for v in videos_result.data}

    # Get recent processed comments
    comments_result = supabase.table("comments").select("*").in_(
        "video_id", video_ids
    ).not_.is_("processed_at", "null").order(
        "processed_at", desc=True
    ).limit(limit).execute()

    activities = []
    for c in comments_result.data:
        activities.append({
            "id": c["id"],
            "video_id": c["video_id"],
            "video_title": video_titles.get(c["video_id"], "Unknown"),
            "content_preview": (c.get("content", "")[:100] + "...") if c.get("content") else "",
            "author_name": c.get("author_name"),
            "status": c["status"],
            "deletion_score": c.get("deletion_score"),
            "ai_reason": c.get("ai_reason"),
            "ai_category": c.get("ai_category"),
            "processed_at": c.get("processed_at"),
        })

    return {"activities": activities}


@router.get("/video-stats")
async def get_video_stats(
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get per-video statistics summary"""
    # Get user's videos with comment counts
    videos_result = supabase.table("videos").select("*").eq(
        "user_id", str(current_user.id)
    ).order("updated_at", desc=True).execute()

    if not videos_result.data:
        return {"video_stats": []}

    video_stats = []
    for video in videos_result.data:
        # Get comment counts for this video
        comments_result = supabase.table("comments").select(
            "status", count="exact"
        ).eq("video_id", video["id"]).execute()

        status_counts = {"deleted": 0, "held": 0, "kept": 0, "pending": 0}
        for c in comments_result.data:
            status = c.get("status", "pending")
            if status in status_counts:
                status_counts[status] += 1

        video_stats.append({
            "id": video["id"],
            "youtube_video_id": video["youtube_video_id"],
            "title": video.get("title"),
            "thumbnail_url": video.get("thumbnail_url"),
            "is_monitoring": video.get("is_monitoring", False),
            "filter_criteria": video.get("filter_criteria"),
            "last_checked_at": video.get("last_checked_at"),
            "comment_stats": {
                "total": sum(status_counts.values()),
                **status_counts,
            },
        })

    return {"video_stats": video_stats}
