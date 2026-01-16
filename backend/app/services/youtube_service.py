from typing import Optional, List
from datetime import datetime
from uuid import UUID
import httpx
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

from app.config import get_settings

settings = get_settings()

YOUTUBE_SCOPES = [
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]


class YouTubeService:
    def __init__(self):
        self.client_config = {
            "web": {
                "client_id": settings.youtube_client_id,
                "client_secret": settings.youtube_client_secret,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": [settings.youtube_redirect_uri],
            }
        }

    def get_auth_url(self, state: str) -> str:
        """Generate YouTube OAuth authorization URL"""
        flow = Flow.from_client_config(
            self.client_config,
            scopes=YOUTUBE_SCOPES,
            redirect_uri=settings.youtube_redirect_uri,
        )
        auth_url, _ = flow.authorization_url(
            access_type="offline",
            include_granted_scopes="true",
            state=state,
            prompt="consent",
        )
        return auth_url

    def exchange_code(self, code: str) -> dict:
        """Exchange authorization code for tokens"""
        flow = Flow.from_client_config(
            self.client_config,
            scopes=YOUTUBE_SCOPES,
            redirect_uri=settings.youtube_redirect_uri,
        )
        flow.fetch_token(code=code)
        credentials = flow.credentials

        return {
            "access_token": credentials.token,
            "refresh_token": credentials.refresh_token,
            "expires_at": credentials.expiry,
        }

    def _get_youtube_client(self, access_token: str, refresh_token: str):
        """Create YouTube API client with credentials"""
        credentials = Credentials(
            token=access_token,
            refresh_token=refresh_token,
            token_uri="https://oauth2.googleapis.com/token",
            client_id=settings.youtube_client_id,
            client_secret=settings.youtube_client_secret,
        )
        return build("youtube", "v3", credentials=credentials)

    async def get_channel_info(self, access_token: str, refresh_token: str) -> Optional[dict]:
        """Get authenticated user's channel info"""
        try:
            youtube = self._get_youtube_client(access_token, refresh_token)
            request = youtube.channels().list(part="snippet,contentDetails", mine=True)
            response = request.execute()

            if response.get("items"):
                channel = response["items"][0]
                return {
                    "channel_id": channel["id"],
                    "title": channel["snippet"]["title"],
                    "thumbnail_url": channel["snippet"]["thumbnails"]["default"]["url"],
                }
            return None
        except Exception as e:
            print(f"Error getting channel info: {e}")
            return None

    async def get_channel_videos(
        self, access_token: str, refresh_token: str, max_results: int = 50
    ) -> List[dict]:
        """Get videos from authenticated user's channel"""
        try:
            youtube = self._get_youtube_client(access_token, refresh_token)

            # First get uploads playlist ID
            channels_request = youtube.channels().list(part="contentDetails", mine=True)
            channels_response = channels_request.execute()

            if not channels_response.get("items"):
                return []

            uploads_playlist_id = channels_response["items"][0]["contentDetails"][
                "relatedPlaylists"
            ]["uploads"]

            # Get videos from uploads playlist
            videos = []
            next_page_token = None

            while len(videos) < max_results:
                playlist_request = youtube.playlistItems().list(
                    part="snippet,contentDetails",
                    playlistId=uploads_playlist_id,
                    maxResults=min(50, max_results - len(videos)),
                    pageToken=next_page_token,
                )
                playlist_response = playlist_request.execute()

                for item in playlist_response.get("items", []):
                    videos.append({
                        "youtube_video_id": item["contentDetails"]["videoId"],
                        "title": item["snippet"]["title"],
                        "thumbnail_url": item["snippet"]["thumbnails"]["medium"]["url"],
                        "published_at": item["snippet"]["publishedAt"],
                    })

                next_page_token = playlist_response.get("nextPageToken")
                if not next_page_token:
                    break

            return videos
        except Exception as e:
            print(f"Error getting channel videos: {e}")
            return []

    async def get_video_comments(
        self,
        access_token: str,
        refresh_token: str,
        video_id: str,
        max_results: int = 100,
    ) -> List[dict]:
        """Get comments for a specific video"""
        try:
            youtube = self._get_youtube_client(access_token, refresh_token)
            comments = []
            next_page_token = None

            while len(comments) < max_results:
                request = youtube.commentThreads().list(
                    part="snippet",
                    videoId=video_id,
                    maxResults=min(100, max_results - len(comments)),
                    pageToken=next_page_token,
                    textFormat="plainText",
                )
                response = request.execute()

                for item in response.get("items", []):
                    comment = item["snippet"]["topLevelComment"]["snippet"]
                    comments.append({
                        "youtube_comment_id": item["id"],
                        "content": comment["textDisplay"],
                        "author_name": comment["authorDisplayName"],
                        "author_channel_id": comment.get("authorChannelId", {}).get("value"),
                        "published_at": comment["publishedAt"],
                        "like_count": comment.get("likeCount", 0),
                    })

                next_page_token = response.get("nextPageToken")
                if not next_page_token:
                    break

            return comments
        except Exception as e:
            print(f"Error getting video comments: {e}")
            return []

    async def delete_comment(
        self, access_token: str, refresh_token: str, comment_id: str
    ) -> bool:
        """Delete a comment"""
        try:
            youtube = self._get_youtube_client(access_token, refresh_token)
            youtube.comments().delete(id=comment_id).execute()
            return True
        except Exception as e:
            print(f"Error deleting comment: {e}")
            return False

    async def set_moderation_status(
        self,
        access_token: str,
        refresh_token: str,
        comment_id: str,
        ban_author: bool = False,
    ) -> bool:
        """Set comment moderation status (hide or reject)"""
        try:
            youtube = self._get_youtube_client(access_token, refresh_token)
            youtube.comments().setModerationStatus(
                id=comment_id,
                moderationStatus="rejected",
                banAuthor=ban_author,
            ).execute()
            return True
        except Exception as e:
            print(f"Error setting moderation status: {e}")
            return False
