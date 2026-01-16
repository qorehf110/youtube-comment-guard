// API Client for CommentGuard Backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Types
export interface User {
  id: string;
  email: string;
  youtube_channel_id: string | null;
  youtube_connected: boolean;
  subscription_plan: 'free' | 'starter' | 'professional' | 'enterprise';
  credits: number;
  created_at: string;
}

export interface Video {
  id: string;
  youtube_video_id: string;
  title: string | null;
  thumbnail_url: string | null;
  filter_criteria: string | null;
  is_monitoring: boolean;
  last_checked_at: string | null;
  comment_stats?: CommentStats | null;
  created_at: string;
}

export interface CommentStats {
  total: number;
  deleted: number;
  held: number;
  kept: number;
  pending: number;
}

export interface Comment {
  id: string;
  video_id: string;
  youtube_comment_id: string;
  content: string | null;
  author_name: string | null;
  deletion_score: number | null;
  status: 'pending' | 'deleted' | 'held' | 'kept';
  ai_reason: string | null;
  ai_category: 'hate' | 'spam' | 'irrelevant' | 'safe' | null;
  processed_at: string | null;
  created_at: string;
}

export interface DashboardStats {
  videos: {
    total: number;
    monitoring: number;
  };
  comments: {
    total: number;
    deleted: number;
    held: number;
    kept: number;
    pending: number;
  };
  user: {
    credits: number;
    subscription_plan: string;
    youtube_connected: boolean;
  };
}

export interface Activity {
  id: string;
  video_id: string;
  video_title: string;
  content_preview: string;
  author_name: string;
  status: string;
  deletion_score: number;
  ai_reason: string;
  ai_category: string;
  processed_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface VideoListResponse {
  videos: Video[];
  total: number;
  page: number;
  page_size: number;
}

export interface CommentListResponse {
  comments: Comment[];
  total: number;
  page: number;
  page_size: number;
}

export interface AnalyzeResponse {
  analyzed_count: number;
  deleted_count: number;
  held_count: number;
  kept_count: number;
  credits_used: number;
}

export interface VideoSyncResponse {
  synced_count: number;
  new_videos: number;
  updated_videos: number;
}

// API Error class
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// API Client
class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new ApiError(response.status, error.detail || 'API Error');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('token', response.access_token);
    return response;
  }

  async register(email: string, password: string): Promise<User> {
    return this.request<User>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/auth/me');
  }

  async getYouTubeAuthUrl(): Promise<{ auth_url: string }> {
    return this.request<{ auth_url: string }>('/api/auth/youtube');
  }

  async disconnectYouTube(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/api/auth/youtube/disconnect', {
      method: 'POST',
    });
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return this.request<{ message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });
  }

  // Videos
  async getVideos(page = 1, pageSize = 20): Promise<VideoListResponse> {
    return this.request<VideoListResponse>(
      `/api/videos?page=${page}&page_size=${pageSize}`
    );
  }

  async getVideo(videoId: string): Promise<Video> {
    return this.request<Video>(`/api/videos/${videoId}`);
  }

  async syncVideos(): Promise<VideoSyncResponse> {
    return this.request<VideoSyncResponse>('/api/videos/sync', {
      method: 'POST',
    });
  }

  async updateFilterCriteria(videoId: string, criteria: string): Promise<Video> {
    return this.request<Video>(`/api/videos/${videoId}/criteria`, {
      method: 'PUT',
      body: JSON.stringify({ filter_criteria: criteria }),
    });
  }

  async updateMonitoring(videoId: string, isMonitoring: boolean): Promise<Video> {
    return this.request<Video>(`/api/videos/${videoId}/monitoring`, {
      method: 'PUT',
      body: JSON.stringify({ is_monitoring: isMonitoring }),
    });
  }

  async analyzeVideo(videoId: string): Promise<AnalyzeResponse> {
    return this.request<AnalyzeResponse>(`/api/videos/${videoId}/analyze`, {
      method: 'POST',
    });
  }

  // Comments
  async getComments(
    page = 1,
    pageSize = 20,
    videoId?: string,
    status?: string
  ): Promise<CommentListResponse> {
    let url = `/api/comments?page=${page}&page_size=${pageSize}`;
    if (videoId) url += `&video_id=${videoId}`;
    if (status) url += `&status_filter=${status}`;
    return this.request<CommentListResponse>(url);
  }

  async getHeldComments(page = 1, pageSize = 20): Promise<CommentListResponse> {
    return this.request<CommentListResponse>(
      `/api/comments/held?page=${page}&page_size=${pageSize}`
    );
  }

  async getVideoComments(
    videoId: string,
    page = 1,
    pageSize = 20,
    status?: string
  ): Promise<CommentListResponse> {
    let url = `/api/comments/video/${videoId}?page=${page}&page_size=${pageSize}`;
    if (status) url += `&status_filter=${status}`;
    return this.request<CommentListResponse>(url);
  }

  async deleteComment(commentId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/comments/${commentId}/delete`, {
      method: 'POST',
    });
  }

  async keepComment(commentId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/comments/${commentId}/keep`, {
      method: 'POST',
    });
  }

  async bulkDeleteComments(commentIds: string[]): Promise<{
    deleted_count: number;
    failed_count: number;
    failed_ids: string[];
  }> {
    return this.request('/api/comments/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ comment_ids: commentIds }),
    });
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>('/api/dashboard/stats');
  }

  async getRecentActivity(limit = 10): Promise<{ activities: Activity[] }> {
    return this.request<{ activities: Activity[] }>(
      `/api/dashboard/recent-activity?limit=${limit}`
    );
  }

  async getVideoStats(): Promise<{ video_stats: Video[] }> {
    return this.request<{ video_stats: Video[] }>('/api/dashboard/video-stats');
  }
}

export const api = new ApiClient();
