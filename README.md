# AI Link — AI 출산 준비 비서

임신 사실을 알게 된 순간부터 돌(12개월)까지, AI가 사용자의 상황을 기억하며 준비물을 챙겨주는 개인 맞춤형 출산 준비 비서입니다. 단순 체크리스트 앱이 아니라, **AI Memory**(프로필·선호도·구매 이력·대화 기록)를 저장하고 이를 바탕으로 지금 필요한 것 / 아직 이른 것 / 불필요한 것을 먼저 판단해 알려줍니다.

## 핵심 기능

- **AI Memory**: 출산 예정일, 임신 주수, 준비 진행률, 이전 구매 이력을 기억하고 "지난번에 카시트를 구매하셨습니다", "필수 준비물은 83% 준비되었습니다" 같은 문장으로 매번 상기시켜줍니다. (`src/lib/ai.ts` → `buildMemoryBanner`)
- **전문가 4단계 평가 체크리스트**: 필수 / 추천 / 선택 / 비추천으로 분류된 준비물 카탈로그(`src/lib/catalog.ts`, `supabase/seed.sql`)를 기반으로, 품목별 신품·중고 평균가, 구매 만족도, 산모 추천율, AI 의견을 제공합니다.
- **출산 시기별 자동 전환**: 임신 주수 또는 아기 생후 일수에 따라 임신초기 → 준비물추천 → 입원가방 → 산후조리 → 신생아관리 → 예방접종 → 100일 → 이유식 → 돌 준비 단계를 AI가 자동으로 판단합니다. (`src/lib/timeline.ts`)
- **가족 공유**: 초대 코드/링크로 남편·조부모·가족을 초대해 체크리스트를 함께 관리하고, "남편이 카시트를 구매했습니다"처럼 누가 무엇을 했는지 활동 기록으로 남깁니다. (`src/app/(app)/family`, `src/app/family/join/[code]`)
- **AI 상담**: "37주인데 아무것도 준비 못했어요" 같은 자유 질문에 현재 상황을 분석해 우선순위 준비물부터 추천합니다. (`src/app/(app)/consult`, `src/app/api/consult`)

## 기술 스택

Next.js 14 (App Router) · TypeScript · Tailwind CSS · PWA · Supabase(Postgres/Auth, 스키마 제공) · Claude API(Anthropic SDK)

## 데이터 계층: 완전 오프라인 데모 + 프로덕션 백엔드 스키마

앱은 기본적으로 **localStorage 기반 저장소**(`src/lib/store.ts`)로 동작해 Supabase 프로젝트 없이도 바로 실행·시연할 수 있습니다 (PWA/오프라인 요구사항 충족). 동시에 `supabase/schema.sql` + `supabase/seed.sql`에 실제 프로덕션용 Postgres 스키마(RLS 정책 포함: profiles, households, household_members, checklist_catalog, checklist_items, ai_memory_log)를 준비해두었습니다.

로컬 데모에서 실제 Supabase 다중 기기 백엔드로 전환하려면:

1. `supabase/schema.sql`, `supabase/seed.sql`을 Supabase 프로젝트에 실행
2. `.env.example`을 참고해 `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` 설정
3. `src/app/**/*.tsx`에서 사용 중인 `store.*` 호출을 `src/lib/supabase/client.ts` 또는 `server.ts`를 사용한 동등한 쿼리로 교체 (타입은 `src/lib/types.ts`와 1:1로 대응)

> 참고: 가족 공유는 데모 모드에서 같은 브라우저(같은 기기·같은 탭 그룹)의 로컬 저장소를 공유하는 방식으로 동작합니다. 여러 기기에서 실시간으로 공유하려면 위 Supabase 전환이 필요합니다.

## 시작하기

```bash
npm install
npm run dev
```

`http://localhost:3000` 접속 → 온보딩 → 대시보드. `ANTHROPIC_API_KEY`를 설정하면 `/consult`가 Claude API로 실시간 응답하고, 없으면 규칙 기반 오프라인 추천 엔진(`offlineConsultReply`)이 동작합니다.

## 프로젝트 구조

```
src/
  app/
    onboarding/            온보딩 (10초 프로필 입력)
    (app)/dashboard/        홈 — D-day, AI Memory 배너, 진행률, 이번 주 추천
    (app)/checklist/         전문가 4단계 체크리스트 + 품목별 AI 구매 추천
    (app)/family/             가족 공유 — 초대 코드/링크, 멤버, 활동 기록
    family/join/[code]/     초대 코드로 참여하는 진입 페이지
    (app)/consult/            AI 상담 채팅
    api/consult/             Claude API 라우트 (폴백 포함)
  lib/
    types.ts, catalog.ts, timeline.ts, labels.ts, ai.ts, store.ts, hooks.ts
    supabase/                프로덕션 백엔드 전환용 클라이언트
supabase/
  schema.sql, seed.sql       Postgres 스키마 + 전문가 카탈로그 시드
```
