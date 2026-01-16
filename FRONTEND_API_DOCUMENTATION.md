# CommentGuard 프론트엔드 개발 API 문서

이 문서는 프론트엔드 개발자가 백엔드 API와 통신하기 위한 상세 명세서입니다.

## 목차
1. [기본 정보](#기본-정보)
2. [인증](#인증)
3. [API 엔드포인트 상세](#api-엔드포인트-상세)
4. [데이터 타입](#데이터-타입)
5. [에러 처리](#에러-처리)
6. [프론트엔드 페이지 요구사항](#프론트엔드-페이지-요구사항)

---

## 기본 정보

### Base URL
- 개발: `http://localhost:8000`
- 프로덕션: `https://api.commentguard.com` (예시)

### 인증 방식
- JWT Bearer Token
- 모든 인증 필요 API는 헤더에 토큰 포함 필요:
```
Authorization: Bearer <access_token>
```

### 응답 형식
- 모든 응답은 JSON 형식
- 성공 시 HTTP 200/201
- 에러 시 HTTP 4xx/5xx with `detail` 메시지

---

## 인증

### 1. 회원가입
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "youtube_channel_id": null,
  "youtube_connected": false,
  "subscription_plan": "free",
  "credits": 1000,
  "created_at": "2025-01-15T10:30:00Z"
}
```

**Errors:**
- `400`: "Email already registered"

---

### 2. 로그인
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "youtube_channel_id": "UC...",
    "youtube_connected": true,
    "subscription_plan": "free",
    "credits": 950,
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `401`: "Invalid email or password"

---

### 3. 현재 사용자 정보
**GET** `/api/auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "youtube_channel_id": "UC...",
  "youtube_connected": true,
  "subscription_plan": "free",
  "credits": 950,
  "created_at": "2025-01-15T10:30:00Z"
}
```

---

### 4. YouTube 연동 시작
**GET** `/api/auth/youtube`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "auth_url": "https://accounts.google.com/o/oauth2/auth?..."
}
```

**사용법:**
1. 이 URL로 사용자를 리다이렉트
2. YouTube 인증 완료 후 `callback`으로 리다이렉트됨
3. 프론트엔드 `/dashboard?youtube_connected=true`로 최종 리다이렉트

---

### 5. YouTube 연동 해제
**POST** `/api/auth/youtube/disconnect`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "YouTube disconnected successfully"
}
```

---

## 영상 API

### 1. 영상 목록 조회
**GET** `/api/videos`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | int | 1 | 페이지 번호 |
| page_size | int | 20 | 페이지당 항목 수 (1-100) |

**Response (200):**
```json
{
  "videos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "youtube_video_id": "dQw4w9WgXcQ",
      "title": "영상 제목",
      "thumbnail_url": "https://i.ytimg.com/vi/.../mqdefault.jpg",
      "filter_criteria": "욕설, 스팸, 광고성 댓글을 삭제해주세요",
      "is_monitoring": true,
      "last_checked_at": "2025-01-15T12:00:00Z",
      "comment_stats": null,
      "created_at": "2025-01-14T10:00:00Z"
    }
  ],
  "total": 25,
  "page": 1,
  "page_size": 20
}
```

---

### 2. YouTube에서 영상 동기화
**POST** `/api/videos/sync`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "synced_count": 50,
  "new_videos": 5,
  "updated_videos": 45
}
```

---

### 3. 영상 상세 조회
**GET** `/api/videos/{video_id}`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "youtube_video_id": "dQw4w9WgXcQ",
  "title": "영상 제목",
  "thumbnail_url": "https://i.ytimg.com/vi/.../mqdefault.jpg",
  "filter_criteria": "욕설, 스팸 댓글 삭제",
  "is_monitoring": true,
  "last_checked_at": "2025-01-15T12:00:00Z",
  "comment_stats": {
    "total": 150,
    "deleted": 30,
    "held": 10,
    "kept": 100,
    "pending": 10
  },
  "created_at": "2025-01-14T10:00:00Z"
}
```

---

### 4. 악성댓글 기준 설정
**PUT** `/api/videos/{video_id}/criteria`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "filter_criteria": "다음 기준으로 악성댓글을 판별해주세요:\n1. 욕설이나 비속어가 포함된 댓글\n2. 다른 채널이나 제품 홍보 댓글\n3. 스팸성 반복 댓글\n\n단, 건설적인 비판이나 피드백은 유지해주세요."
}
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "youtube_video_id": "dQw4w9WgXcQ",
  "title": "영상 제목",
  "thumbnail_url": "https://...",
  "filter_criteria": "다음 기준으로...",
  "is_monitoring": false,
  "last_checked_at": null,
  "created_at": "2025-01-14T10:00:00Z"
}
```

---

### 5. 모니터링 ON/OFF
**PUT** `/api/videos/{video_id}/monitoring`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "is_monitoring": true
}
```

**Response (200):** Video 객체

**Errors:**
- `400`: "Please set filter criteria before enabling monitoring"

---

### 6. 댓글 분석 실행
**POST** `/api/videos/{video_id}/analyze`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "analyzed_count": 100,
  "deleted_count": 15,
  "held_count": 8,
  "kept_count": 77,
  "credits_used": 250
}
```

**Errors:**
- `400`: "Filter criteria not set for this video"
- `400`: "Insufficient credits"
- `403`: "YouTube not connected"

---

## 댓글 API

### 1. 댓글 목록 조회
**GET** `/api/comments`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| video_id | UUID | null | 특정 영상 필터 (선택) |
| status_filter | string | null | 상태 필터: pending, deleted, held, kept |
| page | int | 1 | 페이지 번호 |
| page_size | int | 20 | 페이지당 항목 수 |

**Response (200):**
```json
{
  "comments": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "video_id": "550e8400-e29b-41d4-a716-446655440001",
      "youtube_comment_id": "UgxYZ...",
      "content": "이 영상 최고네요!",
      "author_name": "사용자123",
      "deletion_score": 15,
      "status": "kept",
      "ai_reason": "긍정적인 피드백으로 유지 권장",
      "ai_category": "safe",
      "processed_at": "2025-01-15T12:30:00Z",
      "created_at": "2025-01-15T10:00:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "page_size": 20
}
```

---

### 2. 보류 댓글 목록
**GET** `/api/comments/held`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:** page, page_size

**Response (200):** CommentListResponse (위와 동일 형식)

---

### 3. 영상별 댓글 목록
**GET** `/api/comments/video/{video_id}`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:** status_filter, page, page_size

**Response (200):** CommentListResponse

---

### 4. 댓글 삭제
**POST** `/api/comments/{comment_id}/delete`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Comment deleted successfully"
}
```

---

### 5. 보류 댓글 유지
**POST** `/api/comments/{comment_id}/keep`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Comment kept successfully"
}
```

---

### 6. 다중 댓글 삭제
**POST** `/api/comments/bulk-delete`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "comment_ids": [
    "550e8400-e29b-41d4-a716-446655440010",
    "550e8400-e29b-41d4-a716-446655440011",
    "550e8400-e29b-41d4-a716-446655440012"
  ]
}
```

**Response (200):**
```json
{
  "deleted_count": 2,
  "failed_count": 1,
  "failed_ids": ["550e8400-e29b-41d4-a716-446655440012"]
}
```

---

## 대시보드 API

### 1. 전체 통계
**GET** `/api/dashboard/stats`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "videos": {
    "total": 25,
    "monitoring": 10
  },
  "comments": {
    "total": 1500,
    "deleted": 300,
    "held": 50,
    "kept": 1100,
    "pending": 50
  },
  "user": {
    "credits": 7500,
    "subscription_plan": "free",
    "youtube_connected": true
  }
}
```

---

### 2. 최근 활동
**GET** `/api/dashboard/recent-activity`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | int | 10 | 최대 항목 수 (1-50) |

**Response (200):**
```json
{
  "activities": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "video_id": "550e8400-e29b-41d4-a716-446655440001",
      "video_title": "영상 제목",
      "content_preview": "댓글 내용 미리보기...",
      "author_name": "사용자명",
      "status": "deleted",
      "deletion_score": 95,
      "ai_reason": "심한 욕설이 포함되어 있어 삭제 권장",
      "ai_category": "hate",
      "processed_at": "2025-01-15T12:30:00Z"
    }
  ]
}
```

---

### 3. 영상별 통계
**GET** `/api/dashboard/video-stats`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "video_stats": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "youtube_video_id": "dQw4w9WgXcQ",
      "title": "영상 제목",
      "thumbnail_url": "https://...",
      "is_monitoring": true,
      "filter_criteria": "욕설, 스팸 삭제",
      "last_checked_at": "2025-01-15T12:00:00Z",
      "comment_stats": {
        "total": 150,
        "deleted": 30,
        "held": 10,
        "kept": 100,
        "pending": 10
      }
    }
  ]
}
```

---

## 데이터 타입

### CommentStatus (Enum)
```typescript
type CommentStatus = "pending" | "deleted" | "held" | "kept";
```

### CommentCategory (Enum)
```typescript
type CommentCategory = "hate" | "spam" | "irrelevant" | "safe";
```

### User
```typescript
interface User {
  id: string;           // UUID
  email: string;
  youtube_channel_id: string | null;
  youtube_connected: boolean;
  subscription_plan: "free" | "starter" | "professional" | "enterprise";
  credits: number;
  created_at: string;   // ISO 8601
}
```

### Video
```typescript
interface Video {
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

interface CommentStats {
  total: number;
  deleted: number;
  held: number;
  kept: number;
  pending: number;
}
```

### Comment
```typescript
interface Comment {
  id: string;
  video_id: string;
  youtube_comment_id: string;
  content: string | null;
  author_name: string | null;
  deletion_score: number | null;    // 0-100
  status: CommentStatus;
  ai_reason: string | null;
  ai_category: CommentCategory | null;
  processed_at: string | null;
  created_at: string;
}
```

---

## 에러 처리

### 공통 에러 응답 형식
```json
{
  "detail": "에러 메시지"
}
```

### HTTP 상태 코드
| Code | Description |
|------|-------------|
| 200 | 성공 |
| 201 | 생성 성공 |
| 400 | 잘못된 요청 (유효성 검사 실패) |
| 401 | 인증 실패 (토큰 없음/만료) |
| 403 | 권한 없음 (YouTube 미연결 등) |
| 404 | 리소스 없음 |
| 500 | 서버 에러 |

### 주요 에러 메시지
- `"Invalid authentication credentials"` - 토큰 유효하지 않음
- `"User not found"` - 사용자 없음
- `"YouTube account not connected"` - YouTube 연동 필요
- `"Video not found"` - 영상 없음
- `"Filter criteria not set for this video"` - 기준 미설정
- `"Insufficient credits"` - 크레딧 부족
- `"Email already registered"` - 이메일 중복

---

## 프론트엔드 페이지 요구사항

### 1. 랜딩 페이지 (`/`)
- 서비스 소개
- CTA 버튼 (회원가입/로그인)

### 2. 로그인 페이지 (`/login`)
- 이메일/비밀번호 입력
- 회원가입 링크
- 로그인 성공 시 `/dashboard`로 이동

### 3. 회원가입 페이지 (`/register`)
- 이메일/비밀번호 입력
- 가입 성공 시 로그인 페이지로 이동

### 4. 대시보드 (`/dashboard`)
**필요 데이터:**
- `GET /api/dashboard/stats` - 전체 통계
- `GET /api/dashboard/recent-activity` - 최근 활동

**UI 요소:**
- 통계 카드 (영상 수, 댓글 통계, 크레딧)
- YouTube 연결 상태 표시 (미연결 시 연결 버튼)
- 최근 활동 목록

### 5. 영상 목록 (`/dashboard/videos`)
**필요 데이터:**
- `GET /api/videos` - 영상 목록
- `POST /api/videos/sync` - 동기화

**UI 요소:**
- 영상 카드 그리드 (썸네일, 제목, 모니터링 상태)
- 동기화 버튼
- 페이지네이션

### 6. 영상 상세 (`/dashboard/videos/[id]`)
**필요 데이터:**
- `GET /api/videos/{id}` - 영상 상세
- `GET /api/comments/video/{id}` - 댓글 목록

**UI 요소:**
- 영상 정보 (썸네일, 제목)
- 악성댓글 기준 편집기 (textarea)
- 모니터링 토글 스위치
- 분석 실행 버튼
- 댓글 통계
- 댓글 목록 (상태별 필터)

### 7. 보류 댓글 관리 (`/dashboard/comments/held`)
**필요 데이터:**
- `GET /api/comments/held` - 보류 댓글 목록

**UI 요소:**
- 보류 댓글 카드 (내용, 점수, AI 판단 이유)
- 개별 삭제/유지 버튼
- 다중 선택 + 일괄 삭제 버튼
- 페이지네이션

### 8. 설정 (`/dashboard/settings`)
**필요 데이터:**
- `GET /api/auth/me` - 사용자 정보

**UI 요소:**
- YouTube 연결/해제
- 크레딧 잔량 표시
- 구독 플랜 정보

---

## TypeScript API Client 예시

```typescript
// api/client.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'API Error');
    }

    return response.json();
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(email: string, password: string) {
    return this.request<User>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getMe() {
    return this.request<User>('/api/auth/me');
  }

  // Videos
  async getVideos(page = 1, pageSize = 20) {
    return this.request<VideoListResponse>(
      `/api/videos?page=${page}&page_size=${pageSize}`
    );
  }

  async syncVideos() {
    return this.request<VideoSyncResponse>('/api/videos/sync', {
      method: 'POST',
    });
  }

  async updateFilterCriteria(videoId: string, criteria: string) {
    return this.request<Video>(`/api/videos/${videoId}/criteria`, {
      method: 'PUT',
      body: JSON.stringify({ filter_criteria: criteria }),
    });
  }

  async analyzeVideo(videoId: string) {
    return this.request<AnalyzeResponse>(`/api/videos/${videoId}/analyze`, {
      method: 'POST',
    });
  }

  // Comments
  async getHeldComments(page = 1) {
    return this.request<CommentListResponse>(
      `/api/comments/held?page=${page}`
    );
  }

  async deleteComment(commentId: string) {
    return this.request(`/api/comments/${commentId}/delete`, {
      method: 'POST',
    });
  }

  async keepComment(commentId: string) {
    return this.request(`/api/comments/${commentId}/keep`, {
      method: 'POST',
    });
  }

  // Dashboard
  async getDashboardStats() {
    return this.request<DashboardStats>('/api/dashboard/stats');
  }
}

export const apiClient = new ApiClient();
```

---

## 개발 체크리스트

### Phase 1: 기본 구조
- [ ] Next.js 프로젝트 설정
- [ ] Tailwind CSS 설정
- [ ] API 클라이언트 구현
- [ ] 인증 상태 관리 (Context/Zustand)
- [ ] 로그인/회원가입 페이지

### Phase 2: 핵심 기능
- [ ] 대시보드 레이아웃
- [ ] 영상 목록 페이지
- [ ] 영상 상세 페이지
- [ ] 악성댓글 기준 에디터
- [ ] 댓글 분석 실행

### Phase 3: 댓글 관리
- [ ] 보류 댓글 관리 페이지
- [ ] 댓글 삭제/유지 기능
- [ ] 다중 선택 및 일괄 처리

### Phase 4: 마무리
- [ ] YouTube 연동 플로우
- [ ] 설정 페이지
- [ ] 에러 핸들링 & 토스트
- [ ] 반응형 디자인
- [ ] 다크 모드

---

**문서 버전**: 1.0
**작성일**: 2025-01-16
**백엔드 API 버전**: 1.0.0
