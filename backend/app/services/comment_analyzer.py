from typing import List, Optional
from datetime import datetime
from uuid import UUID
from supabase import Client

from app.services.youtube_service import YouTubeService
from app.services.claude_service import ClaudeService
from app.services.auth_service import AuthService
from app.models.comment import CommentStatus


class CommentAnalyzer:
    """
    Main service for analyzing and processing comments.
    Orchestrates YouTube fetching, Claude analysis, and database updates.
    """

    def __init__(
        self,
        supabase: Client,
        youtube_service: YouTubeService,
        claude_service: ClaudeService,
        auth_service: AuthService,
    ):
        self.supabase = supabase
        self.youtube = youtube_service
        self.claude = claude_service
        self.auth = auth_service

        # Thresholds for comment classification
        self.DELETE_THRESHOLD = 90
        self.HOLD_THRESHOLD = 70

    async def analyze_video_comments(
        self,
        user_id: UUID,
        video_id: UUID,
        max_comments: int = 100,
    ) -> dict:
        """
        Analyze comments for a specific video.

        Returns:
            dict with analysis results and statistics
        """
        # Get user's YouTube tokens
        tokens = await self.auth.get_user_youtube_tokens(user_id)
        if not tokens:
            raise ValueError("YouTube not connected")

        # Get video info
        video_result = self.supabase.table("videos").select("*").eq("id", str(video_id)).execute()
        if not video_result.data:
            raise ValueError("Video not found")

        video = video_result.data[0]

        if not video.get("filter_criteria"):
            raise ValueError("Filter criteria not set for this video")

        # Fetch comments from YouTube
        youtube_comments = await self.youtube.get_video_comments(
            access_token=tokens["youtube_access_token"],
            refresh_token=tokens["youtube_refresh_token"],
            video_id=video["youtube_video_id"],
            max_results=max_comments,
        )

        if not youtube_comments:
            return {
                "analyzed_count": 0,
                "deleted_count": 0,
                "held_count": 0,
                "kept_count": 0,
                "credits_used": 0,
            }

        # Check and deduct credits
        credits_needed = self.claude.calculate_credits(
            youtube_comments, video["filter_criteria"]
        )

        credits_deducted = await self.auth.deduct_credits(user_id, credits_needed)
        if not credits_deducted:
            raise ValueError("Insufficient credits")

        # Prepare comments for analysis
        comments_for_analysis = [
            {"id": c["youtube_comment_id"], "content": c["content"]}
            for c in youtube_comments
        ]

        # Analyze with Claude
        analysis_results = await self.claude.analyze_comments(
            comments=comments_for_analysis,
            video_title=video["title"],
            video_description=None,
            filter_criteria=video["filter_criteria"],
        )

        # Create a lookup map for analysis results
        results_map = {r["comment_id"]: r for r in analysis_results}

        # Process results
        stats = {
            "analyzed_count": len(youtube_comments),
            "deleted_count": 0,
            "held_count": 0,
            "kept_count": 0,
            "credits_used": credits_needed,
        }

        for comment in youtube_comments:
            analysis = results_map.get(comment["youtube_comment_id"], {})
            deletion_score = analysis.get("deletion_score", 0)

            # Determine status based on score
            if deletion_score >= self.DELETE_THRESHOLD:
                status = CommentStatus.DELETED
                stats["deleted_count"] += 1

                # Actually delete from YouTube
                await self.youtube.delete_comment(
                    access_token=tokens["youtube_access_token"],
                    refresh_token=tokens["youtube_refresh_token"],
                    comment_id=comment["youtube_comment_id"],
                )

            elif deletion_score >= self.HOLD_THRESHOLD:
                status = CommentStatus.HELD
                stats["held_count"] += 1
            else:
                status = CommentStatus.KEPT
                stats["kept_count"] += 1

            # Save to database
            self.supabase.table("comments").upsert({
                "video_id": str(video_id),
                "youtube_comment_id": comment["youtube_comment_id"],
                "content": comment["content"],
                "author_name": comment["author_name"],
                "author_channel_id": comment.get("author_channel_id"),
                "deletion_score": deletion_score,
                "status": status.value,
                "ai_reason": analysis.get("reason"),
                "ai_category": analysis.get("category"),
                "processed_at": datetime.utcnow().isoformat(),
            }, on_conflict="video_id,youtube_comment_id").execute()

        # Update video's last checked time
        self.supabase.table("videos").update({
            "last_checked_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }).eq("id", str(video_id)).execute()

        return stats

    async def process_held_comment(
        self,
        user_id: UUID,
        comment_id: UUID,
        action: str,  # "delete" or "keep"
    ) -> bool:
        """
        Process a held comment based on user's decision.
        """
        # Get comment info
        comment_result = self.supabase.table("comments").select(
            "*, videos(user_id, youtube_video_id)"
        ).eq("id", str(comment_id)).execute()

        if not comment_result.data:
            raise ValueError("Comment not found")

        comment = comment_result.data[0]

        # Verify ownership
        if str(comment["videos"]["user_id"]) != str(user_id):
            raise ValueError("Not authorized")

        if action == "delete":
            # Get tokens and delete from YouTube
            tokens = await self.auth.get_user_youtube_tokens(user_id)
            if tokens:
                await self.youtube.delete_comment(
                    access_token=tokens["youtube_access_token"],
                    refresh_token=tokens["youtube_refresh_token"],
                    comment_id=comment["youtube_comment_id"],
                )

            new_status = CommentStatus.DELETED
        else:
            new_status = CommentStatus.KEPT

        # Update database
        self.supabase.table("comments").update({
            "status": new_status.value,
            "processed_at": datetime.utcnow().isoformat(),
        }).eq("id", str(comment_id)).execute()

        return True

    async def get_video_comment_stats(self, video_id: UUID) -> dict:
        """Get comment statistics for a video."""
        result = self.supabase.table("comments").select(
            "status", count="exact"
        ).eq("video_id", str(video_id)).execute()

        stats = {
            "total": 0,
            "deleted": 0,
            "held": 0,
            "kept": 0,
            "pending": 0,
        }

        # Count by status
        for comment in result.data:
            stats["total"] += 1
            status = comment["status"]
            if status in stats:
                stats[status] += 1

        return stats
