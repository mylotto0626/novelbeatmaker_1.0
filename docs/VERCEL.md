# Vercel 배포 가이드

이 문서는 novel-beatmaker 프로젝트를 Vercel에 배포하기 위한 단계별 가이드를 제공합니다.

## 배포 체크리스트

### 1. GitHub에 저장소 푸시

- GitHub (또는 GitLab/Bitbucket)에 저장소를 생성하고 코드를 푸시합니다.

### 2. Vercel에서 프로젝트 Import

- https://vercel.com/new 접속
- 저장소를 Import 선택

### 3. Framework 설정

- Framework Preset: **Next.js** (자동 감지됨)

### 4. 환경 변수 설정 (Production AND Preview)

Vercel 대시보드에서 다음 환경 변수들을 **Production과 Preview 모두**에 설정합니다:

```
OPENAI_API_KEY=sk-proj-...
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PRICE_ID=price_test_...
PRO_MODEL=gpt-5o
```

**설정 방법:**

1. Vercel 대시보드 → Project → Settings → Environment Variables
2. 각 환경 변수를 추가 (Production과 Preview 모두 선택)
3. Save 클릭

### 5. 배포 시작

- **Deploy** 버튼 클릭

### 6. 배포 완료 후 도메인 확인

- 배포가 완료되면 Vercel이 제공하는 라이브 도메인을 복사합니다
- 예: `https://your-app.vercel.app`

### 7. NEXT_PUBLIC_SITE_URL 업데이트

- 초기에 placeholder를 사용했다면, 실제 배포된 도메인으로 `NEXT_PUBLIC_SITE_URL`을 업데이트합니다
- 환경 변수 업데이트 후 재배포 필요

### 8. 프로덕션 환경 테스트

다음 기능들을 테스트합니다:

- ✅ `/api/generate` 엔드포인트가 JSON을 반환하는지 확인
- ✅ Pro 업그레이드 → Stripe Checkout → `/success` 페이지에서 upsert 검증
- ✅ Supabase 테이블 확인:
  - `generations` 테이블에 insert 확인
  - `profiles` 테이블에 insert 확인
  - `usage_logs` 테이블에 insert 확인

### 9. (선택) Analytics 및 Speed Insights 활성화

- Vercel Project → Settings → **Analytics** 활성화
- Vercel Project → Settings → **Speed Insights** 활성화

### 10. 커스텀 도메인 설정 (선택)

- 커스텀 도메인을 추가하는 경우, Step 7을 다시 실행하여 `NEXT_PUBLIC_SITE_URL`을 업데이트합니다

---

## 환경 변수 상세 설명

### 기본 설정

- **OPENAI_API_KEY**

  - OpenAI API 키
  - 예: `sk-proj-...`

- **NEXT_PUBLIC_SITE_URL**
  - 배포된 사이트의 URL
  - 예: `https://YOUR-PROJECT.vercel.app`

### Supabase 설정

- **NEXT_PUBLIC_SUPABASE_URL**

  - Supabase 프로젝트 URL
  - 예: `https://YOUR_PROJECT.supabase.co`

- **NEXT_PUBLIC_SUPABASE_ANON_KEY**
  - Supabase Anon Key
  - 예: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### Stripe 설정 (테스트)

- **STRIPE_SECRET_KEY**

  - Stripe Secret Key (테스트)
  - 예: `sk_test_...`

- **NEXT_PUBLIC_STRIPE_PRICE_ID**
  - Stripe Price ID (테스트)
  - 예: `price_test_...`

### 모델 설정 (선택사항)

- **PRO_MODEL**
  - Pro 사용자를 위한 모델명
  - 예: `gpt-5o` 또는 `gpt-4o`
  - 기본값: `gpt-4o` (설정하지 않으면)

## 참고사항

- 환경 변수는 빌드 시점에 적용됩니다
- `.env.local`은 로컬 개발용이며 Vercel에는 업로드되지 않습니다
- 환경 변수 변경 후 재배포가 필요할 수 있습니다
- `/api/ping` 엔드포인트로 OpenAI 연결을 확인할 수 있습니다
