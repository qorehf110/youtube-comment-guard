# CommentGuard Backend

AI 기반 유튜브 악성댓글 자동 관리 서비스의 백엔드 API 서버입니다.

## 기술 스택

- **Framework**: FastAPI (Python 3.10+)
- **Database**: Supabase (PostgreSQL)
- **AI**: Anthropic Claude API
- **YouTube**: YouTube Data API v3

## 설치 및 실행

### 1. 환경 설정

```bash
# 가상환경 생성
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt

# 환경변수 설정
cp .env.example .env
# .env 파일을 열어서 실제 값 입력
```

### 2. 환경 변수 설정

`.env` 파일에 다음 값들을 설정해야 합니다:

```env
# Application
APP_ENV=development
APP_SECRET_KEY=your-super-secret-key

# Supabase (https://supabase.com에서 프로젝트 생성 후 획득)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# YouTube OAuth (Google Cloud Console에서 OAuth 2.0 클라이언트 생성)
YOUTUBE_CLIENT_ID=your-client-id
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_REDIRECT_URI=http://localhost:8000/api/auth/youtube/callback

# Claude API (Anthropic Console에서 API 키 생성)
ANTHROPIC_API_KEY=your-anthropic-api-key

# JWT
JWT_SECRET_KEY=your-jwt-secret
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

# Frontend URL (CORS 설정용)
FRONTEND_URL=http://localhost:3000
```

### 3. 데이터베이스 설정

1. [Supabase](https://supabase.com)에서 새 프로젝트 생성
2. SQL Editor에서 `supabase/migrations/001_initial_schema.sql` 실행
3. Project Settings > API에서 URL과 키 값 복사

### 4. YouTube API 설정

1. [Google Cloud Console](https://console.cloud.google.com) 접속
2. 새 프로젝트 생성
3. YouTube Data API v3 활성화
4. OAuth 2.0 클라이언트 ID 생성 (웹 애플리케이션)
5. 승인된 리디렉션 URI 추가: `http://localhost:8000/api/auth/youtube/callback`

### 5. 서버 실행

```bash
# 개발 서버 실행
uvicorn app.main:app --reload --port 8000

# 또는
python -m app.main
```

서버가 실행되면:
- API 문서: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API 엔드포인트

### 인증 (Auth)
| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/auth/register` | 회원가입 |
| POST | `/api/auth/login` | 로그인 |
| GET | `/api/auth/me` | 현재 사용자 정보 |
| GET | `/api/auth/youtube` | YouTube OAuth 시작 |
| GET | `/api/auth/youtube/callback` | YouTube OAuth 콜백 |

### 영상 (Videos)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/videos` | 영상 목록 |
| POST | `/api/videos/sync` | YouTube에서 영상 동기화 |
| GET | `/api/videos/{id}` | 영상 상세 |
| PUT | `/api/videos/{id}/criteria` | 악성댓글 기준 설정 |
| PUT | `/api/videos/{id}/monitoring` | 모니터링 ON/OFF |
| POST | `/api/videos/{id}/analyze` | 댓글 분석 실행 |

### 댓글 (Comments)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/comments` | 댓글 목록 |
| GET | `/api/comments/held` | 보류 댓글 목록 |
| GET | `/api/comments/video/{id}` | 영상별 댓글 |
| POST | `/api/comments/{id}/delete` | 댓글 삭제 |
| POST | `/api/comments/{id}/keep` | 보류 댓글 유지 |
| POST | `/api/comments/bulk-delete` | 다중 삭제 |

### 대시보드 (Dashboard)
| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/dashboard/stats` | 전체 통계 |
| GET | `/api/dashboard/recent-activity` | 최근 활동 |
| GET | `/api/dashboard/video-stats` | 영상별 통계 |

## 프로젝트 구조

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 앱 진입점
│   ├── config.py            # 환경 설정
│   ├── dependencies.py      # 의존성 주입
│   │
│   ├── api/                 # API 라우터
│   │   ├── auth.py
│   │   ├── videos.py
│   │   ├── comments.py
│   │   └── dashboard.py
│   │
│   ├── services/            # 비즈니스 로직
│   │   ├── auth_service.py
│   │   ├── youtube_service.py
│   │   ├── claude_service.py
│   │   └── comment_analyzer.py
│   │
│   ├── models/              # 데이터 모델
│   │   ├── user.py
│   │   ├── video.py
│   │   └── comment.py
│   │
│   └── schemas/             # Pydantic 스키마
│       ├── auth.py
│       ├── video.py
│       └── comment.py
│
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
│
├── requirements.txt
├── .env.example
└── README.md
```

## 배포

### Vercel (권장)

자세한 배포 방법은 `DEPLOYMENT.md` 참조.

### Docker

```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 라이선스

Private - All rights reserved
