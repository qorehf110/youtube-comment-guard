from fastapi import APIRouter

from app.api import auth, videos, comments, dashboard

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(videos.router, prefix="/videos", tags=["Videos"])
api_router.include_router(comments.router, prefix="/comments", tags=["Comments"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
