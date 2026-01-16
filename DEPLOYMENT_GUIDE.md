# CommentGuard 배포 가이드

서버 없이 저렴하게 웹사이트를 호스팅하는 방법을 안내합니다.

## 추천 아키텍처

```
┌──────────────────────────────────────────────────────────────┐
│                      Vercel (무료)                           │
│  ┌─────────────────┐    ┌─────────────────────────────────┐ │
│  │   Next.js       │    │   API Routes (Serverless)       │ │
│  │   Frontend      │    │   /api/* → FastAPI on Railway   │ │
│  └─────────────────┘    └─────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    Railway ($5/월~)                          │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Python FastAPI Backend                      │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    Supabase (무료)                           │
│  ┌───────────────┐    ┌───────────────┐                     │
│  │  PostgreSQL   │    │     Auth      │                     │
│  │   Database    │    │   (Optional)  │                     │
│  └───────────────┘    └───────────────┘                     │
└──────────────────────────────────────────────────────────────┘
```

## 비용 예상

| 서비스 | 무료 티어 | 유료 시작가 |
|--------|-----------|-------------|
| Vercel (프론트) | 무료 (100GB 대역폭/월) | $20/월 |
| Railway (백엔드) | $5 크레딧/월 | $5/월~ |
| Supabase (DB) | 500MB DB, 무제한 API | $25/월 |
| **총합** | **~$0-5/월** | **$50/월~** |

---

## 1단계: Supabase 설정

### 1.1 프로젝트 생성

1. [supabase.com](https://supabase.com) 가입
2. "New Project" 클릭
3. 프로젝트 정보 입력:
   - Name: `commentguard`
   - Database Password: 안전한 비밀번호 생성 (저장해두기)
   - Region: `Northeast Asia (Seoul)` 또는 가까운 지역
4. "Create new project" 클릭 (2-3분 소요)

### 1.2 데이터베이스 스키마 생성

1. 좌측 메뉴 "SQL Editor" 클릭
2. "New query" 클릭
3. `backend/supabase/migrations/001_initial_schema.sql` 내용 붙여넣기
4. "Run" 클릭

### 1.3 API 키 확인

1. 좌측 메뉴 "Project Settings" → "API"
2. 다음 값들을 복사해서 저장:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGciOi...`
   - **service_role key**: `eyJhbGciOi...` (⚠️ 비밀 유지!)

---

## 2단계: YouTube API 설정

### 2.1 Google Cloud 프로젝트 생성

1. [console.cloud.google.com](https://console.cloud.google.com) 접속
2. 프로젝트 선택 드롭다운 → "새 프로젝트"
3. 프로젝트 이름: `commentguard`
4. "만들기" 클릭

### 2.2 YouTube Data API 활성화

1. 좌측 메뉴 "API 및 서비스" → "라이브러리"
2. "YouTube Data API v3" 검색
3. 클릭 → "사용" 버튼 클릭

### 2.3 OAuth 2.0 클라이언트 생성

1. "API 및 서비스" → "사용자 인증 정보"
2. "사용자 인증 정보 만들기" → "OAuth 클라이언트 ID"
3. OAuth 동의 화면 먼저 구성 필요:
   - User Type: "외부" 선택
   - 앱 이름: `CommentGuard`
   - 사용자 지원 이메일: 본인 이메일
   - 개발자 연락처: 본인 이메일
   - "저장 후 계속"
   - 범위 추가: YouTube Data API v3 관련 범위 선택
   - 테스트 사용자 추가 (본인 Gmail)
4. OAuth 클라이언트 ID 생성:
   - 애플리케이션 유형: "웹 애플리케이션"
   - 이름: `CommentGuard Web`
   - 승인된 리디렉션 URI 추가:
     - 개발: `http://localhost:8000/api/auth/youtube/callback`
     - 프로덕션: `https://your-backend.railway.app/api/auth/youtube/callback`
5. 클라이언트 ID와 시크릿 저장

---

## 3단계: Claude API 키 발급

1. [console.anthropic.com](https://console.anthropic.com) 가입
2. "API Keys" → "Create Key"
3. 키 이름: `commentguard`
4. API 키 복사해서 저장

---

## 4단계: Railway 백엔드 배포

### 4.1 Railway 가입

1. [railway.app](https://railway.app) 가입 (GitHub 계정 추천)
2. 가입 시 $5 무료 크레딧 제공

### 4.2 GitHub 저장소 준비

```bash
cd /Users/baekinsung/Desktop/youtube_comment_guard

# Git 초기화 (아직 안 했다면)
git init
git add .
git commit -m "Initial commit: CommentGuard backend"

# GitHub에 저장소 생성 후
git remote add origin https://github.com/YOUR_USERNAME/commentguard.git
git push -u origin main
```

### 4.3 Railway 프로젝트 생성

1. Railway 대시보드에서 "New Project"
2. "Deploy from GitHub repo" 선택
3. `commentguard` 저장소 선택
4. Root Directory를 `backend`로 설정

### 4.4 환경 변수 설정

Railway 프로젝트 → "Variables" 탭에서 추가:

```env
APP_ENV=production
APP_SECRET_KEY=your-random-secret-key-here

SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

YOUTUBE_CLIENT_ID=your-client-id
YOUTUBE_CLIENT_SECRET=your-client-secret
YOUTUBE_REDIRECT_URI=https://your-app.railway.app/api/auth/youtube/callback

ANTHROPIC_API_KEY=your-anthropic-key

JWT_SECRET_KEY=your-jwt-secret-key
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

FRONTEND_URL=https://your-app.vercel.app
```

### 4.5 배포 설정

Railway는 자동으로 Python 프로젝트를 감지합니다.

`backend/railway.json` 파일 생성 (선택사항):
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "uvicorn app.main:app --host 0.0.0.0 --port $PORT",
    "restartPolicyType": "ON_FAILURE"
  }
}
```

또는 `backend/Procfile` 생성:
```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### 4.6 도메인 설정

1. Railway 프로젝트 → "Settings" → "Domains"
2. "Generate Domain" 클릭
3. 생성된 URL 확인 (예: `commentguard-production.up.railway.app`)
4. YouTube OAuth 리디렉션 URI 업데이트

---

## 5단계: Vercel 프론트엔드 배포

### 5.1 Next.js 프로젝트 생성 (프론트엔드 개발자용)

```bash
npx create-next-app@latest frontend --typescript --tailwind --app
cd frontend
```

### 5.2 Vercel 배포

1. [vercel.com](https://vercel.com) 가입 (GitHub 계정 추천)
2. "New Project" → GitHub 저장소 선택
3. Root Directory: `frontend`
4. 환경 변수 추가:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app
   ```
5. "Deploy" 클릭

### 5.3 도메인 설정

1. Vercel 프로젝트 → "Settings" → "Domains"
2. 커스텀 도메인 추가 또는 제공된 `.vercel.app` 도메인 사용

---

## 6단계: 최종 설정 업데이트

모든 배포 완료 후 다음 값들을 업데이트:

### Railway 환경 변수 업데이트
```env
FRONTEND_URL=https://commentguard.vercel.app
YOUTUBE_REDIRECT_URI=https://commentguard-production.up.railway.app/api/auth/youtube/callback
```

### Google Cloud OAuth 리디렉션 URI 추가
- 프로덕션 URL: `https://commentguard-production.up.railway.app/api/auth/youtube/callback`

---

## 대안: 100% 서버리스 (Vercel만 사용)

Vercel Serverless Functions로 Python 백엔드를 실행할 수도 있습니다.
단, 실행 시간 제한(10-60초)과 cold start 이슈가 있습니다.

### 구조
```
project/
├── api/
│   ├── auth/
│   │   ├── login.py
│   │   ├── register.py
│   │   └── youtube.py
│   ├── videos/
│   │   └── index.py
│   └── comments/
│       └── index.py
├── app/           # Next.js 프론트엔드
└── vercel.json
```

### vercel.json
```json
{
  "builds": [
    {
      "src": "api/**/*.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    }
  ]
}
```

**권장하지 않는 이유:**
- Python cold start가 느림
- 실행 시간 제한으로 대량 댓글 분석 어려움
- 디버깅이 어려움

---

## 모니터링 및 로깅

### Railway 로그 확인
- Railway 대시보드 → "Deployments" → "View Logs"

### Vercel 로그 확인
- Vercel 대시보드 → "Deployments" → "Functions" 탭

### Supabase 로그
- Supabase 대시보드 → "Database" → "Logs"

---

## 문제 해결

### CORS 에러
`backend/app/main.py`에서 CORS 설정 확인:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend.vercel.app"],
    ...
)
```

### YouTube OAuth 에러
1. 리디렉션 URI가 정확히 일치하는지 확인
2. OAuth 동의 화면에서 테스트 사용자 추가 확인
3. API 할당량 확인

### 데이터베이스 연결 에러
1. Supabase URL과 키가 올바른지 확인
2. RLS 정책이 올바르게 설정되었는지 확인
3. service_role 키 사용 여부 확인

---

## 확장 시 고려사항

### 트래픽 증가 시
1. **Railway**: 자동 스케일링 지원, 유료 플랜 전환
2. **Supabase**: Pro 플랜으로 업그레이드
3. **Vercel**: Pro 플랜으로 업그레이드

### 백그라운드 작업
대량 댓글 처리를 위해 별도의 워커가 필요한 경우:
- Railway Background Workers
- Supabase Edge Functions
- AWS Lambda + SQS

---

## 체크리스트

- [ ] Supabase 프로젝트 생성
- [ ] 데이터베이스 스키마 적용
- [ ] Google Cloud 프로젝트 및 YouTube API 설정
- [ ] Claude API 키 발급
- [ ] GitHub 저장소 생성 및 푸시
- [ ] Railway 백엔드 배포
- [ ] Railway 환경 변수 설정
- [ ] Vercel 프론트엔드 배포 (프론트엔드 개발 후)
- [ ] 도메인 및 CORS 설정
- [ ] YouTube OAuth 리디렉션 URI 업데이트
- [ ] 전체 플로우 테스트

---

**문서 버전**: 1.0
**작성일**: 2025-01-16
