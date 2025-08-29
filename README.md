# Web3Auth + Supabase Hybrid Architecture POC

Web3Auth를 활용한 하이브리드 아키텍처(클라이언트 인증 + 서버사이드 데이터) 및 Supabase 백엔드 통합 Proof of Concept 애플리케이션입니다.

## 🎯 POC 목표 및 성과

이 POC는 다음과 같은 기술적 과제들을 해결하고 검증합니다:

### ✅ **해결된 핵심 문제들**

1. **Web3Auth + Next.js 하이브리드 통합**
   - Web3Auth의 클라이언트 전용 특성을 존중하면서도 서버사이드 데이터 접근 구현
   - JWT 토큰 기반 클라이언트-서버 인증 브릿지 구축
   - OAuth 모달과 소셜 로그인의 안정적인 동작 보장

2. **Supabase와 커스텀 인증 시스템 통합**
   - Web3Auth JWT를 Supabase RLS(Row Level Security)와 연동
   - 커스텀 헤더 기반 보안 정책으로 데이터 격리 보장
   - 클라이언트 인증 후 서버사이드 데이터베이스 작업 가능

3. **보안 최적화**
   - 모든 Supabase 보안 어드바이저 경고 해결
   - RLS 활성화로 "unrestricted" 테이블 문제 해결
   - 사용자별 데이터 완전 격리

4. **아키텍처 안정성**
   - 클라이언트 기반 인증의 안정성과 서버사이드 데이터 처리의 장점 결합
   - 복잡한 상태 동기화 문제 회피를 통한 안정적인 사용자 경험
   - 지역별 맞춤 로그인 옵션 제공

## 🏗️ 아키텍처 구조

### 하이브리드 아키텍처 구조
```mermaid
graph TB
    subgraph "Client Side"
        A[Web Browser] --> B[Next.js Frontend]
        B --> C[Web3Auth Modal]
        C --> D[Social Providers]
        D --> E[Google/Apple/Email/SMS]
        B --> F[Client Components]
        F --> G[useWeb3AuthState Hook]
    end
    
    subgraph "Server Side"
        H[Next.js API Routes] --> I[JWT Manager]
        J[Middleware] --> K[Route Protection]
        L[Server Components] --> M[getServerSession]
        N[Server Actions] --> O[Supabase Client]
    end
    
    subgraph "External Services"
        P[Supabase Database]
        Q[Web3Auth Service]
    end
    
    subgraph "Database"
        R[Profiles Table]
        S[Notes Table]
        T[RLS Policies]
    end
    
    C --> Q
    G --> H
    H --> I
    I --> J
    L --> O
    N --> O
    O --> P
    P --> R
    P --> S
    P --> T
```

### 하이브리드 인증 플로우
```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant CC as Client Component
    participant SC as Server Component
    participant M as Middleware
    participant A as API Route
    participant DB as Supabase
    
    U->>B: 초기 방문
    B->>CC: 클라이언트 컴포넌트 로드
    CC->>CC: Web3Auth 초기화
    CC->>U: 로그인 화면 표시
    
    U->>CC: 로그인 버튼 클릭
    CC->>CC: Web3Auth 모달 오픈
    CC->>A: OAuth 인증 완료 후 JWT 저장
    A->>A: HTTP-Only 쿠키 설정
    A->>CC: 인증 성공 응답
    CC->>U: 인증된 UI 표시
    
    alt 서버사이드 페이지 접근
        U->>SC: /profile, /notes 등 접근
        B->>M: 요청 + JWT 쿠키
        M->>M: JWT 검증
        M->>SC: 인증된 요청
        SC->>SC: getServerSession()
        SC->>DB: 사용자 데이터 조회 (RLS 적용)
        DB->>SC: 데이터 반환
        SC->>U: SSR된 인증 페이지 표시
    end
```

### 보안 모델
```mermaid
graph TD
    subgraph "인증 레이어"
        A[Web3Auth JWT] --> B[서버사이드 검증]
        B --> C[x-user-id 헤더]
    end
    
    subgraph "데이터베이스 레이어"
        D[Supabase RLS] --> E[커스텀 정책]
        E --> F[사용자별 데이터 격리]
    end
    
    subgraph "보안 정책"
        G[Profiles Table]
        H[Notes Table]
        I[Foreign Key 관계]
    end
    
    C --> D
    F --> G
    F --> H
    G --> I
    H --> I
```

## 🚀 주요 기능

### **1. 다중 로그인 방식**
- 이메일, 전화번호, Google, Apple 로그인
- 지역별 맞춤 UX (한국 IP에서 전화번호 로그인 우선 표시)
- IP 기반 지역 자동 감지

### **2. 하이브리드 렌더링 (Client + SSR)**
- 메인 페이지: 클라이언트 기반으로 Web3Auth 모달과 OAuth 안정성 보장
- 데이터 페이지: 서버사이드 렌더링으로 보안과 성능 최적화
- JWT 브릿지를 통한 클라이언트-서버 인증 상태 동기화

### **3. 실시간 CRUD 작업**
- 노트 생성, 읽기, 삭제
- 서버 액션을 통한 데이터베이스 조작
- 실시간 페이지 리밸리데이션

### **4. 보안 강화**
- Row Level Security (RLS) 활성화
- 사용자별 데이터 완전 격리
- SQL 인젝션 방지

### **5. 사용자 프로필 관리**
- 자동 프로필 생성
- Web3Auth 정보와 Supabase 연동
- 프로필 정보 서버사이드 렌더링

## 📁 프로젝트 구조

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 메인 페이지 (Client Component)
│   ├── dashboard/         # 대시보드 페이지 (SSR)
│   ├── profile/           # 프로필 페이지 (SSR)
│   ├── notes/             # 노트 관리 페이지
│   │   ├── page.tsx       # 노트 목록 (SSR)
│   │   └── new/           # 노트 생성
│   └── api/
│       └── auth/
│           ├── token/     # JWT 토큰 관리 API
│           └── check/     # 인증 상태 확인 API
├── components/
│   ├── LoginButtonsWrapper.tsx    # 로그인 버튼들
│   ├── UserProfile.tsx           # 사용자 프로필 컴포넌트 (Client)
│   ├── ServerUserProfile.tsx     # 서버용 프로필 컴포넌트
│   ├── HybridAuthWrapper.tsx     # 하이브리드 인증 래퍼
│   ├── NotesList.tsx            # 노트 목록 컴포넌트
│   └── ui/                      # shadcn/ui 컴포넌트들
├── lib/
│   ├── auth/
│   │   ├── jwt.ts              # JWT 관리 유틸리티
│   │   └── server.ts           # 서버사이드 인증
│   ├── supabase/
│   │   ├── client.ts           # 클라이언트 Supabase
│   │   ├── server.ts           # 서버 Supabase (커스텀 헤더)
│   │   └── types.ts            # 타입 정의
│   └── actions/
│       └── notes.ts            # 노트 서버 액션
├── hooks/
│   └── useWeb3AuthState.ts     # Web3Auth 상태 관리 + 서버 동기화
└── middleware.ts               # Next.js 미들웨어 (라우트 보호)
```

## 🛠️ 기술 스택

### **Frontend**
- **Next.js 15** - App Router, Server Components, Server Actions
- **React 19** - 최신 React 기능 활용
- **TypeScript** - 타입 안전성
- **shadcn/ui** - UI 컴포넌트
- **Tailwind CSS** - 스타일링

### **Backend & Database**
- **Supabase** - PostgreSQL 기반 BaaS
- **Row Level Security (RLS)** - 데이터베이스 보안
- **Server Actions** - 서버사이드 데이터 조작

### **Authentication**
- **Web3Auth Modal SDK** - 소셜 로그인
- **JWT (JSON Web Tokens)** - 세션 관리
- **HTTP-Only Cookies** - 보안 토큰 저장

### **Deployment**
- **Vercel** - 서버리스 배포 플랫폼

## 🚀 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. 환경 변수 설정
`.env.local` 파일 생성:

```bash
# Web3Auth Configuration
NEXT_PUBLIC_WEB3AUTH_CLIENT_ID=your_web3auth_client_id

# Supabase Configuration  
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# JWT Secret (프로덕션에서 변경 필수)
JWT_SECRET=your-super-secret-jwt-key

# 지역 테스트용 (선택사항)
# NEXT_PUBLIC_FORCE_COUNTRY=KR  # 또는 US
```

### 3. 개발 서버 실행
```bash
npm run dev
```

## 🔧 설정 가이드

### Web3Auth 설정
1. [Web3Auth Dashboard](https://dashboard.web3auth.io/) 접속
2. 새 프로젝트 생성
3. Client ID 발급
4. Allowed Origins에 도메인 추가:
   - `http://localhost:3000` (개발용)
   - `https://your-domain.com` (프로덕션용)

### Supabase 설정
1. [Supabase Dashboard](https://supabase.com/dashboard) 접속
2. 새 프로젝트 생성
3. 다음 테이블 생성:

```sql
-- Profiles 테이블
CREATE TABLE public.profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    web3auth_user_id TEXT UNIQUE NOT NULL,
    email TEXT,
    name TEXT,
    avatar_url TEXT,
    verifier TEXT,
    verifier_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notes 테이블
CREATE TABLE public.notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id),
    title TEXT NOT NULL,
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 활성화
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
```

4. RLS 정책은 애플리케이션 실행 시 자동으로 생성됩니다.

## 🎨 사용법

### 1. 로그인
- 메인 페이지에서 원하는 로그인 방식 선택
- 한국 IP: 전화번호가 최상단에 표시
- 해외 IP: 이메일이 최상단에 표시

### 2. 프로필 확인
- 로그인 후 "프로필 페이지" 버튼 클릭
- 서버사이드에서 렌더링된 사용자 정보 확인

### 3. 노트 관리
- "노트 관리" 버튼 클릭
- 새 노트 생성, 기존 노트 확인 및 삭제
- 모든 작업이 서버 액션을 통해 실시간 반영

## 🔒 보안 특징

### 1. Row Level Security (RLS)
- 데이터베이스 레벨에서 사용자별 데이터 격리
- 커스텀 `x-user-id` 헤더 기반 인증

### 2. JWT 토큰 보안
- HTTP-Only 쿠키로 XSS 공격 방지
- 서버사이드 토큰 검증

### 3. 미들웨어 기반 라우트 보호
- 인증이 필요한 페이지 자동 보호
- 미인증 사용자 리다이렉트

## 🚀 배포

### Vercel 배포
1. GitHub 저장소에 푸시
2. Vercel에서 프로젝트 import
3. 환경 변수 설정
4. 자동 배포 완료

### 환경 변수 (프로덕션)
- `NEXT_PUBLIC_WEB3AUTH_CLIENT_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `JWT_SECRET` (강력한 시크릿으로 변경)

## 🐛 문제 해결

### 일반적인 문제들

1. **Web3Auth 인증 실패**
   - 팝업 차단 해제
   - Allowed Origins 확인
   - 브라우저의 쿠키/로컬 스토리지 허용 확인

2. **Supabase 연결 오류**
   - 환경 변수 확인
   - RLS 정책 상태 확인
   - 커스텀 x-user-id 헤더 전달 확인

3. **하이브리드 인증 문제**
   - 클라이언트와 서버 인증 상태 불일치 시 페이지 새로고침
   - JWT 쿠키 저장 확인
   - Web3Auth 모달 초기화 문제는 메인 페이지 클라이언트 컴포넌트로 해결

### 아키텍처 고려사항

4. **상태 동기화 이슈**
   - Web3Auth는 클라이언트 전용이므로 완전한 SSR 불가능
   - 하이브리드 접근법으로 각 컴포넌트의 특성에 맞는 렌더링 방식 선택
   - 복잡한 상태 동기화보다 안정적인 분리 아키텍처 선택

## 📈 성능 모니터링

### Supabase Advisors
- 보안 경고: 모든 ERROR 레벨 해결 완료
- 성능 경고: 현재 아키텍처 한계 내에서 최적화 완료

### 주요 메트릭
- 초기 페이지 로드: 클라이언트 Web3Auth 초기화 + 서버 데이터 SSR
- 인증 상태 확인: 클라이언트 기본, 서버 페이지는 SSR
- 데이터베이스 쿼리: RLS 정책 최적화 적용

### 아키텍처 장점
- **안정성**: 클라이언트 전용 라이브러리의 특성 존중
- **성능**: 데이터 페이지는 SSR로 빠른 렌더링
- **보안**: JWT 브릿지 + RLS로 데이터 보호
- **확장성**: 각 페이지별 최적 렌더링 방식 적용 가능

---

## 📝 라이선스

MIT License

---

**이 POC는 Web3Auth와 Supabase를 활용한 하이브리드 웹 애플리케이션 아키텍처의 실용적 접근법을 제시합니다.**