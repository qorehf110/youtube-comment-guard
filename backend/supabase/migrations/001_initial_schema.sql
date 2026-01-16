-- CommentGuard Initial Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    youtube_channel_id VARCHAR(100),
    youtube_access_token TEXT,
    youtube_refresh_token TEXT,
    youtube_token_expires_at TIMESTAMP WITH TIME ZONE,
    subscription_plan VARCHAR(50) DEFAULT 'free',
    credits INTEGER DEFAULT 1000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Videos table
CREATE TABLE IF NOT EXISTS videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    youtube_video_id VARCHAR(50) NOT NULL,
    title TEXT,
    thumbnail_url TEXT,
    filter_criteria TEXT,
    is_monitoring BOOLEAN DEFAULT false,
    last_checked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, youtube_video_id)
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    youtube_comment_id VARCHAR(100) NOT NULL,
    content TEXT,
    author_name VARCHAR(255),
    author_channel_id VARCHAR(100),
    deletion_score INTEGER,
    status VARCHAR(20) DEFAULT 'pending',
    ai_reason TEXT,
    ai_category VARCHAR(50),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(video_id, youtube_comment_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);
CREATE INDEX IF NOT EXISTS idx_videos_monitoring ON videos(is_monitoring) WHERE is_monitoring = true;
CREATE INDEX IF NOT EXISTS idx_comments_video_id ON comments(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_status ON comments(status);
CREATE INDEX IF NOT EXISTS idx_comments_deletion_score ON comments(deletion_score DESC);

-- Row Level Security (RLS) policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own data
CREATE POLICY "Users can view own data" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own data" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Policy: Users can only access their own videos
CREATE POLICY "Users can view own videos" ON videos
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own videos" ON videos
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own videos" ON videos
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete own videos" ON videos
    FOR DELETE USING (user_id = auth.uid());

-- Policy: Users can access comments on their videos
CREATE POLICY "Users can view comments on own videos" ON comments
    FOR SELECT USING (
        video_id IN (SELECT id FROM videos WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can insert comments on own videos" ON comments
    FOR INSERT WITH CHECK (
        video_id IN (SELECT id FROM videos WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update comments on own videos" ON comments
    FOR UPDATE USING (
        video_id IN (SELECT id FROM videos WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete comments on own videos" ON comments
    FOR DELETE USING (
        video_id IN (SELECT id FROM videos WHERE user_id = auth.uid())
    );

-- Note: For service role access (backend), RLS is bypassed
-- The backend uses supabase_service_key which has full access
