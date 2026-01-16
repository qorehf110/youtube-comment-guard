from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, List
from uuid import UUID

from app.dependencies import (
    get_supabase,
    get_current_user,
    get_current_user_with_youtube,
    get_comment_analyzer,
)
from app.services.comment_analyzer import CommentAnalyzer
from app.schemas.auth import UserResponse
from app.schemas.comment import (
    CommentResponse,
    CommentListResponse,
    BulkDeleteRequest,
    BulkDeleteResponse,
)
from app.models.comment import CommentStatus

router = APIRouter()


@router.get("", response_model=CommentListResponse)
async def list_comments(
    video_id: Optional[UUID] = None,
    status_filter: Optional[CommentStatus] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get comments with optional filters"""
    offset = (page - 1) * page_size

    # Build query - first get user's video IDs
    videos_result = supabase.table("videos").select("id").eq(
        "user_id", str(current_user.id)
    ).execute()

    if not videos_result.data:
        return CommentListResponse(
            comments=[],
            total=0,
            page=page,
            page_size=page_size,
        )

    video_ids = [v["id"] for v in videos_result.data]

    # Build comments query
    query = supabase.table("comments").select("*", count="exact")

    if video_id:
        # Verify user owns this video
        if str(video_id) not in video_ids:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Video not found",
            )
        query = query.eq("video_id", str(video_id))
    else:
        query = query.in_("video_id", video_ids)

    if status_filter:
        query = query.eq("status", status_filter.value)

    # Get total count first
    count_result = query.execute()
    total = count_result.count or 0

    # Get paginated results
    result = query.order(
        "created_at", desc=True
    ).range(offset, offset + page_size - 1).execute()

    comments = [
        CommentResponse(
            id=c["id"],
            video_id=c["video_id"],
            youtube_comment_id=c["youtube_comment_id"],
            content=c.get("content"),
            author_name=c.get("author_name"),
            deletion_score=c.get("deletion_score"),
            status=c["status"],
            ai_reason=c.get("ai_reason"),
            ai_category=c.get("ai_category"),
            processed_at=c.get("processed_at"),
            created_at=c["created_at"],
        )
        for c in result.data
    ]

    return CommentListResponse(
        comments=comments,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/held", response_model=CommentListResponse)
async def list_held_comments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get all held comments that need review"""
    offset = (page - 1) * page_size

    # Get user's video IDs
    videos_result = supabase.table("videos").select("id").eq(
        "user_id", str(current_user.id)
    ).execute()

    if not videos_result.data:
        return CommentListResponse(
            comments=[],
            total=0,
            page=page,
            page_size=page_size,
        )

    video_ids = [v["id"] for v in videos_result.data]

    # Get held comments
    count_result = supabase.table("comments").select(
        "*", count="exact"
    ).in_("video_id", video_ids).eq("status", "held").execute()

    total = count_result.count or 0

    result = supabase.table("comments").select("*").in_(
        "video_id", video_ids
    ).eq("status", "held").order(
        "deletion_score", desc=True
    ).range(offset, offset + page_size - 1).execute()

    comments = [
        CommentResponse(
            id=c["id"],
            video_id=c["video_id"],
            youtube_comment_id=c["youtube_comment_id"],
            content=c.get("content"),
            author_name=c.get("author_name"),
            deletion_score=c.get("deletion_score"),
            status=c["status"],
            ai_reason=c.get("ai_reason"),
            ai_category=c.get("ai_category"),
            processed_at=c.get("processed_at"),
            created_at=c["created_at"],
        )
        for c in result.data
    ]

    return CommentListResponse(
        comments=comments,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/video/{video_id}", response_model=CommentListResponse)
async def list_video_comments(
    video_id: UUID,
    status_filter: Optional[CommentStatus] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: UserResponse = Depends(get_current_user),
    supabase=Depends(get_supabase),
):
    """Get comments for a specific video"""
    # Verify ownership
    video_result = supabase.table("videos").select("id").eq(
        "id", str(video_id)
    ).eq("user_id", str(current_user.id)).execute()

    if not video_result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found",
        )

    offset = (page - 1) * page_size

    # Build query
    query = supabase.table("comments").select("*", count="exact").eq(
        "video_id", str(video_id)
    )

    if status_filter:
        query = query.eq("status", status_filter.value)

    count_result = query.execute()
    total = count_result.count or 0

    result = query.order(
        "deletion_score", desc=True
    ).range(offset, offset + page_size - 1).execute()

    comments = [
        CommentResponse(
            id=c["id"],
            video_id=c["video_id"],
            youtube_comment_id=c["youtube_comment_id"],
            content=c.get("content"),
            author_name=c.get("author_name"),
            deletion_score=c.get("deletion_score"),
            status=c["status"],
            ai_reason=c.get("ai_reason"),
            ai_category=c.get("ai_category"),
            processed_at=c.get("processed_at"),
            created_at=c["created_at"],
        )
        for c in result.data
    ]

    return CommentListResponse(
        comments=comments,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.post("/{comment_id}/delete")
async def delete_comment(
    comment_id: UUID,
    current_user: UserResponse = Depends(get_current_user_with_youtube),
    comment_analyzer: CommentAnalyzer = Depends(get_comment_analyzer),
):
    """Delete a comment (marks as deleted and removes from YouTube)"""
    try:
        await comment_analyzer.process_held_comment(
            user_id=current_user.id,
            comment_id=comment_id,
            action="delete",
        )
        return {"message": "Comment deleted successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post("/{comment_id}/keep")
async def keep_comment(
    comment_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    comment_analyzer: CommentAnalyzer = Depends(get_comment_analyzer),
):
    """Keep a held comment (marks as kept)"""
    try:
        await comment_analyzer.process_held_comment(
            user_id=current_user.id,
            comment_id=comment_id,
            action="keep",
        )
        return {"message": "Comment kept successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post("/bulk-delete", response_model=BulkDeleteResponse)
async def bulk_delete_comments(
    request: BulkDeleteRequest,
    current_user: UserResponse = Depends(get_current_user_with_youtube),
    comment_analyzer: CommentAnalyzer = Depends(get_comment_analyzer),
):
    """Delete multiple comments at once"""
    deleted_count = 0
    failed_ids = []

    for comment_id in request.comment_ids:
        try:
            await comment_analyzer.process_held_comment(
                user_id=current_user.id,
                comment_id=comment_id,
                action="delete",
            )
            deleted_count += 1
        except Exception:
            failed_ids.append(comment_id)

    return BulkDeleteResponse(
        deleted_count=deleted_count,
        failed_count=len(failed_ids),
        failed_ids=failed_ids,
    )
