### **[개발 지시서] Web3Auth 및 Supabase 연동 인증 시스템 구축**

**1. 프로젝트 개요**

- **목표:** Next.js 애플리케이션에 Web3Auth를 이용한 지갑 인증 시스템을 도입하고, 인증된 사용자가 Supabase 데이터베이스의 본인 데이터에만 안전하게 접근하고 수정할 수 있는 권한 관리 시스템을 구축합니다.
- **핵심 아키텍처:** BFF(Backend for Frontend) 패턴을 적용합니다. 클라이언트는 Web3Auth로 신원을 증명하고, 이 증명을 Next.js 백엔드 API에 전달합니다. 백엔드는 이를 검증한 후 Supabase 접근을 위한 세션 토큰(JWT)을 발급하여 클라이언트에 전달합니다.

**2. 기술 요구사항**

- **프레임워크:** Next.js (App Router 기준)
- **라이브러리:**
  - `@web3auth/modal`: 클라이언트 측 지갑 연결 및 인증 UI
  - `@supabase/supabase-js`: 클라이언트 및 서버 측 Supabase 통신
  - `ethers`: 암호화 서명 생성(클라이언트) 및 검증(서버)
  - `jsonwebtoken`: 서버 측 Supabase 커스텀 JWT 생성
- **필요 환경변수 (.env.local):**
  | 변수명 | 설명 | 위치 |
  | :--- | :--- | :--- |
  | `NEXT_PUBLIC_WEB3AUTH_CLIENT_ID` | Web3Auth 프로젝트 클라이언트 ID | Client-side |
  | `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | Client-side |
  | `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Supabase 프로젝트 Public Anon Key | Client-side |
  | `SUPABASE_SERVICE_ROLE_KEY` | Supabase 프로젝트 Service Role Key (모든 권한) | Server-side |
  | `SUPABASE_JWT_SECRET` | Supabase 프로젝트 JWT Secret (토큰 서명용) | Server-side |

**3. 개발 Task 상세**

#### **Task 1: Supabase 환경 설정**

1.  **사용자 정보 테이블 생성:**

    - `public` 스키마에 `users` (또는 `profiles`) 테이블을 생성합니다.
    - **컬럼 정의:**
      - `id`: `uuid`, Primary Key, `auth.users.id`를 참조하는 Foreign Key 설정
      - `wallet_address`: `text`, `UNIQUE` 제약 조건 설정
      - `created_at`: `timestamp with time zone`, 기본값 `now()`
    - `users` 테이블에 대한 RLS(Row Level Security)를 활성화합니다.

2.  **데이터 접근 정책(RLS) 설정:**

    - 보호가 필요한 모든 테이블(예: `posts`)에 RLS를 활성화합니다.
    - **정책 예시 (`posts` 테이블):** 사용자는 자신의 `posts`만 조회하고 수정할 수 있습니다.

      ```sql
      -- 본인 게시물만 조회 가능
      CREATE POLICY "Enable read access for own posts" ON posts
      FOR SELECT USING (auth.uid() = user_id);

      -- 본인 게시물만 수정 가능
      CREATE POLICY "Enable update for own posts" ON posts
      FOR UPDATE USING (auth.uid() = user_id);
      ```

#### **Task 2: 프론트엔드 로그인 로직 구현**

1.  **`LoginButton.tsx` 컴포넌트 생성:**

    - 버튼 클릭 시 `handleLogin` 함수를 실행합니다.

2.  **`handleLogin` 함수 로직 상세:**

    - **Web3Auth 초기화 및 연결:** `@web3auth/modal`을 사용하여 지갑 연결 모달을 실행하고 provider를 획득합니다.
    - **서명 데이터 생성:** `ethers`를 사용하여 `signer`와 `address`(지갑 주소)를 가져옵니다.
    - **서명 메시지 정의:** 재전송 공격(Replay Attack) 방지를 위해 타임스탬프나 Nonce를 포함한 메시지를 생성합니다. (예: `"Supabase 로그인을 요청합니다. nonce: ${Date.now()}"`)
    - **메시지 서명:** `signer.signMessage()`를 호출하여 서명 값을 획득합니다.
    - **백엔드 API 호출:** `/api/auth/login` 엔드포인트로 `POST` 요청을 보냅니다.
      - **Request Body:** `{ address: string, message: string, signature: string }`
    - **세션 설정:** API로부터 성공적으로 `accessToken`을 받으면, `supabase.auth.setSession({ access_token: accessToken })`을 호출하여 Supabase 클라이언트의 인증 상태를 설정합니다.
    - 모든 과정에서 `try...catch`를 사용하여 에러를 처리하고 사용자에게 피드백을 제공합니다.

#### **Task 3: 백엔드 인증 API 구현**

1.  **`app/api/auth/login/route.ts` 파일 생성:**

2.  **API 로직 상세:**

    - **Admin Supabase 클라이언트 초기화:** `SUPABASE_SERVICE_ROLE_KEY`를 사용하여 모든 권한을 가진 어드민 클라이언트를 생성합니다.
    - **Request Body 파싱:** 클라이언트로부터 `address`, `message`, `signature`를 받습니다.
    - **서명 검증:** `ethers.utils.verifyMessage(message, signature)`를 실행하여 반환된 주소가 요청에 포함된 `address`와 일치하는지 확인합니다. 불일치 시 `401 Unauthorized` 에러를 반환합니다.
    - **사용자 조회 및 프로비저닝:**
      - 검증된 `address`를 조건으로 `users` 테이블을 조회합니다.
      - **기존 사용자:** `id` (Supabase UUID)를 변수에 저장합니다.
      - **신규 사용자:**
        1.  `supabaseAdmin.auth.admin.createUser()`를 호출하여 `auth.users`에 새 사용자를 생성합니다. `user_metadata`에 `wallet_address`를 저장합니다.
        2.  생성된 사용자의 `id`와 `wallet_address`를 `public.users` 테이블에 `INSERT` 합니다.
        3.  새로 생성된 `id`를 변수에 저장합니다.
    - **Supabase JWT 생성 (Minting):**
      - `jsonwebtoken` 라이브러리를 사용합니다.
      - **Payload 구성:**
        ```json
        {
          "aud": "authenticated",
          "exp": "토큰 만료 시간 (현재시간 + 1시간)",
          "sub": "사용자의 Supabase UUID",
          "role": "authenticated"
        }
        ```
      - `jwt.sign(payload, process.env.SUPABASE_JWT_SECRET)`을 호출하여 토큰을 서명합니다.
    - **응답 반환:** 생성된 `accessToken`을 JSON 형태로 클라이언트에 반환합니다. (`{ accessToken: "..." }`)

#### **Task 4: 인증 후 데이터 통신 테스트**

1.  로그인 상태에서만 접근 가능한 페이지/컴포넌트(예: `Profile.tsx`)를 생성합니다.
2.  해당 컴포넌트에서 `useEffect`를 사용하여 RLS가 적용된 테이블(예: `posts`)의 데이터를 조회하거나 수정하는 Supabase 함수를 호출합니다.
3.  로그인한 사용자의 권한에 따라 데이터가 정상적으로 조회/수정되는지, 권한이 없는 데이터에 대한 접근은 차단되는지 확인하여 RLS 정책이 올바르게 동작하는지 검증합니다.

**4. 보안 고려사항**

- **서버 측 키 관리:** `SUPABASE_SERVICE_ROLE_KEY`와 `SUPABASE_JWT_SECRET`은 절대 클라이언트 코드에 노출되어서는 안 됩니다. 환경 변수 관리에 유의하십시오.
- **서명 검증:** 백엔드에서의 서명 검증은 본인 인증의 핵심이므로 누락 없이 구현해야 합니다.
- **재전송 공격 방지:** 서명 메시지에 서버에서 발급한 일회성 `nonce`를 포함시키는 로직을 추가하면 보안 수준을 더욱 향상시킬 수 있습니다. (추가 개선 과제)
