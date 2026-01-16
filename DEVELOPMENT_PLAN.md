# CommentGuard 개발 계획서

## 프로젝트 개요
**CommentGuard** - AI 기반 유튜브 악성댓글 자동 관리 서비스

### 기술 스택 결정
- **백엔드**: Python FastAPI
- **데이터베이스**: Supabase (PostgreSQL)
- **AI**: Anthropic Claude API
- **호스팅**: Vercel (프론트엔드) + Vercel Serverless Functions 또는 Railway/Render (백엔드)
- **프론트엔드**: Next.js + React (별도 개발)

---

## 1. 백엔드 개발 계획

### 1.1 MVP 핵심 기능 범위
1. **인증 시스템**
   - 이메일/비밀번호 회원가입/로그인
   - YouTube OAuth 2.0 연동
   - JWT 토큰 기반 세션 관리

2. **영상 관리**
   - YouTube 채널 영상 목록 조회
   - 영상별 악성댓글 기준 설정 (자연어)
   - 모니터링 ON/OFF 설정

3. **댓글 분석 및 삭제**
   - Claude API를 통한 댓글 분석
   - 삭제 필요도 점수화 (0-100%)
   - 3단계 분류 (즉시삭제/보류/유지)
   - YouTube API를 통한 댓글 삭제

4. **대시보드 API**
   - 영상별 댓글 현황 조회
   - 보류 상태 댓글 관리
   - 삭제 이력 조회

### 1.2 백엔드 디렉토리 구조
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI 앱 진입점
│   ├── config.py               # 환경 설정
│   ├── dependencies.py         # 의존성 주입
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py             # 인증 API
│   │   ├── videos.py           # 영상 관리 API
│   │   ├── comments.py         # 댓글 관리 API
│   │   └── dashboard.py        # 대시보드 API
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── auth_service.py     # 인증 비즈니스 로직
│   │   ├── youtube_service.py  # YouTube API 연동
│   │   ├── claude_service.py   # Claude API 연동
│   │   └── comment_analyzer.py # 댓글 분석 로직
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── video.py
│   │   └── comment.py
│   │
│   └── schemas/
│       ├── __init__.py
│       ├── auth.py
│       ├── video.py
│       └── comment.py
│
├── requirements.txt
├── .env.example
└── README.md
```

### 1.3 데이터베이스 스키마 (Supabase)

```sql
-- Users 테이블
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    youtube_channel_id VARCHAR(100),
    youtube_access_token TEXT,
    youtube_refresh_token TEXT,
    youtube_token_expires_at TIMESTAMP,
    subscription_plan VARCHAR(50) DEFAULT 'free',
    credits INTEGER DEFAULT 1000,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Videos 테이블
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    youtube_video_id VARCHAR(50) NOT NULL,
    title TEXT,
    thumbnail_url TEXT,
    filter_criteria TEXT,
    is_monitoring BOOLEAN DEFAULT false,
    last_checked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, youtube_video_id)
);

-- Comments 테이블
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
    youtube_comment_id VARCHAR(100) NOT NULL,
    content TEXT,
    author_name VARCHAR(255),
    author_channel_id VARCHAR(100),
    deletion_score INTEGER,
    status VARCHAR(20) DEFAULT 'pending',
    ai_reason TEXT,
    ai_category VARCHAR(50),
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(video_id, youtube_comment_id)
);

-- 인덱스
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_monitoring ON videos(is_monitoring);
CREATE INDEX idx_comments_video_id ON comments(video_id);
CREATE INDEX idx_comments_status ON comments(status);
```

### 1.4 API 엔드포인트 설계

#### 인증 API
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| POST | `/api/auth/logout` | 로그아웃 |
| GET | `/api/auth/me` | 현재 사용자 정보 |
| GET | `/api/auth/youtube` | YouTube OAuth 시작 |
| GET | `/api/auth/youtube/callback` | YouTube OAuth 콜백 |

#### 영상 API
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/videos` | 내 채널 영상 목록 |
| GET | `/api/videos/{video_id}` | 영상 상세 정보 |
| PUT | `/api/videos/{video_id}/criteria` | 악성댓글 기준 설정 |
| PUT | `/api/videos/{video_id}/monitoring` | 모니터링 ON/OFF |
| POST | `/api/videos/{video_id}/analyze` | 수동 댓글 분석 실행 |

#### 댓글 API
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/comments` | 전체 댓글 목록 (필터링) |
| GET | `/api/comments/video/{video_id}` | 영상별 댓글 목록 |
| GET | `/api/comments/held` | 보류 상태 댓글 목록 |
| POST | `/api/comments/{comment_id}/delete` | 댓글 삭제 |
| POST | `/api/comments/{comment_id}/keep` | 보류 댓글 유지 처리 |
| POST | `/api/comments/bulk-delete` | 다중 댓글 삭제 |

#### 대시보드 API
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/dashboard/stats` | 전체 통계 |
| GET | `/api/dashboard/recent-activity` | 최근 활동 내역 |

---

## 2. 프론트엔드 개발 계획

### 2.1 기술 스택
- **프레임워크**: Next.js 14+ (App Router)
- **UI 라이브러리**: React 18+
- **스타일링**: Tailwind CSS
- **상태 관리**: React Query (TanStack Query)
- **인증**: NextAuth.js 또는 직접 구현
- **차트**: Recharts 또는 Chart.js

### 2.2 페이지 구조
```
pages/
├── / (Landing Page)
├── /login
├── /register
├── /dashboard
│   ├── / (Overview)
│   ├── /videos
│   ├── /videos/[id]
│   ├── /comments
│   ├── /comments/held
│   └── /settings
```

### 2.3 핵심 컴포넌트
1. **AuthProvider**: 인증 상태 관리
2. **VideoList**: 영상 목록 표시
3. **VideoCard**: 개별 영상 카드
4. **FilterCriteriaEditor**: 악성댓글 기준 입력
5. **CommentList**: 댓글 목록 표시
6. **CommentCard**: 개별 댓글 (점수, 상태 표시)
7. **HeldCommentReview**: 보류 댓글 검토 인터페이스
8. **StatsCard**: 통계 카드
9. **DeletionScoreBadge**: 삭제 점수 표시 배지

### 2.4 UI/UX 요구사항
- 반응형 디자인 (모바일/태블릿/데스크톱)
- 다크/라이트 모드 지원
- 로딩 상태 표시
- 에러 핸들링 및 토스트 알림
- 실시간 댓글 상태 업데이트

---

## 3. 호스팅 추천

### 3.1 서버리스 호스팅 방안

#### Option A: Vercel + Vercel Serverless (추천)
**장점**:
- 프론트엔드와 백엔드 동일 플랫폼
- 무료 티어 제공 (Hobby Plan)
- 자동 배포 (GitHub 연동)
- Edge Functions 지원

**구성**:
- 프론트엔드: Next.js on Vercel
- 백엔드: Vercel Serverless Functions (Python)
- DB: Supabase (외부)

**비용**: 무료 시작 가능, 트래픽 증가 시 $20/월~

#### Option B: Vercel (프론트) + Railway (백엔드)
**장점**:
- Railway는 Python 네이티브 지원
- 장기 실행 작업 가능 (배치 처리)
- PostgreSQL 내장 옵션

**비용**: Vercel 무료 + Railway $5/월~

#### Option C: Vercel (프론트) + Render (백엔드)
**장점**:
- Render 무료 티어 제공
- Docker 지원
- Background Workers 지원

**비용**: 무료 시작 가능

### 3.2 추천: Option A (Vercel 통합)

MVP 단계에서는 **Vercel 단일 플랫폼**을 추천합니다:

1. **배포 단순화**: GitHub 푸시만으로 자동 배포
2. **비용 효율**: 무료 티어로 시작
3. **확장성**: 트래픽 증가 시 자동 스케일링
4. **통합 관리**: 프론트/백엔드 단일 대시보드

단, Vercel Serverless의 실행 시간 제한(10초~60초)이 있으므로,
대량 배치 처리가 필요한 경우 Supabase Edge Functions 또는
별도 Background Job 서비스 고려 필요.

---

## 4. 개발 일정 (예상)

### Phase 1: 백엔드 기초 (1주)
- [ ] 프로젝트 셋업 및 환경 구성
- [ ] Supabase 데이터베이스 스키마 생성
- [ ] 인증 시스템 구현 (회원가입/로그인)
- [ ] YouTube OAuth 연동

### Phase 2: 핵심 기능 (1-2주)
- [ ] YouTube API 연동 (영상/댓글 조회)
- [ ] Claude API 연동 (댓글 분석)
- [ ] 댓글 분석 알고리즘 구현
- [ ] 댓글 삭제 기능 구현

### Phase 3: API 완성 (1주)
- [ ] 대시보드 API 구현
- [ ] API 문서화 (OpenAPI/Swagger)
- [ ] 테스트 작성

### Phase 4: 프론트엔드 (2-3주)
- [ ] UI/UX 디자인
- [ ] 페이지 구현
- [ ] API 연동
- [ ] 테스트 및 디버깅

### Phase 5: 배포 및 런칭 (1주)
- [ ] Vercel 배포 설정
- [ ] 도메인 연결
- [ ] 모니터링 설정
- [ ] 베타 테스트

---

## 5. 환경 변수

```env
# App
APP_ENV=development
APP_SECRET_KEY=your-secret-key

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# YouTube API
YOUTUBE_CLIENT_ID=your-client-id
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_REDIRECT_URI=http://localhost:3000/api/auth/youtube/callback

# Claude API
ANTHROPIC_API_KEY=your-anthropic-api-key

# JWT
JWT_SECRET_KEY=your-jwt-secret
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60
```

---

## 6. 다음 단계

1. **백엔드 개발 시작**: 이 문서 기반으로 백엔드 코드 작성
2. **프론트엔드 문서 전달**: API 문서 완성 후 프론트엔드 개발 착수
3. **테스트 환경 구축**: Supabase 프로젝트 생성, API 키 발급
