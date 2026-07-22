-- AI Link: AI 출산 준비 비서
-- Supabase / PostgreSQL schema
-- Run in the Supabase SQL editor, or via `supabase db push`.

create extension if not exists "pgcrypto";

-- ============================================================
-- 1. Profiles: User Information (spec §User Information)
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  due_date date, -- 출산 예정일
  delivery_method text check (delivery_method in ('natural', 'csection', 'undecided')),
  parity text check (parity in ('first', 'second_plus')), -- 첫째/둘째
  plurality text check (plurality in ('singleton', 'multiple')), -- 단태아/다태아
  baby_gender text check (baby_gender in ('boy', 'girl', 'unknown')),
  feeding_plan text check (feeding_plan in ('breastfeeding', 'formula', 'mixed', 'undecided')),
  region text, -- 거주 지역
  active_household_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 2. User Preferences (spec §User Preference)
-- ============================================================
create table if not exists user_preferences (
  user_id uuid primary key references profiles (id) on delete cascade,
  brand_preference text[] default '{}',
  budget_krw integer,
  prefers_used boolean default false, -- 중고 구매 선호 여부
  parenting_style text, -- 육아 스타일
  purchase_pattern text, -- 구매 패턴 (신중형/즉흥형 등)
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. Households + Family Sharing (spec §가족 공유 기능)
--    A household is the shareable unit: mother + husband + grandparents.
-- ============================================================
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null default '우리 가족',
  owner_id uuid not null references profiles (id) on delete cascade,
  invite_code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
  created_at timestamptz not null default now()
);

create table if not exists household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  role text not null check (role in ('mother', 'father', 'grandparent', 'family')) default 'family',
  display_name text not null,
  joined_at timestamptz not null default now(),
  unique (household_id, user_id)
);

alter table profiles
  add constraint profiles_active_household_fk
  foreign key (active_household_id) references households (id) on delete set null;

-- ============================================================
-- 4. Checklist catalog: expert-curated master list
--    (spec §전문가 평가 시스템, §AI 구매 추천 기능, §산모 후기 기반 추천 시스템)
-- ============================================================
create table if not exists checklist_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null, -- 외출용품/수유용품/수면용품/위생용품/의류 등
  phase text not null, -- 임신초기/준비물추천/입원가방/산후조리/신생아관리/예방접종/100일준비/이유식/돌준비
  tier text not null check (tier in ('essential', 'recommended', 'optional', 'not_recommended')),
  recommended_timing text, -- 추천 구매 시기
  recommended_qty text, -- 권장 수량
  avg_price_new integer,
  avg_price_used integer,
  buy_recommendation text check (buy_recommendation in ('new', 'used', 'either', 'rent', 'skip')),
  satisfaction_rate integer, -- 구매 만족도 (%)
  recommend_rate integer, -- 산모 추천율 (%)
  avg_usage_period text, -- 실제 사용 기간
  ai_opinion text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 5. Checklist items: household-specific instances
--    (spec §체크리스트 시스템, §준비물 상태)
-- ============================================================
create table if not exists checklist_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households (id) on delete cascade,
  catalog_id uuid references checklist_catalog (id),
  name text not null,
  category text not null,
  tier text not null check (tier in ('essential', 'recommended', 'optional', 'not_recommended')),
  status text not null default 'undecided' check (
    status in (
      'purchased', 'gifted', 'planned', 'considering',
      'renting', 'provided_by_postpartum_center', 'not_needed', 'buy_later', 'undecided'
    )
  ),
  quantity integer default 1,
  memo text,
  purchase_date date,
  price integer,
  brand text,
  is_gift boolean default false,
  updated_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists checklist_items_household_idx on checklist_items (household_id);

-- ============================================================
-- 6. AI Memory: recommendations, conversations, purchase history, progress
--    (spec §AI Memory, 반드시 저장한다)
-- ============================================================
create table if not exists ai_memory_log (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households (id) on delete cascade,
  user_id uuid references profiles (id),
  kind text not null check (kind in ('recommendation', 'conversation', 'purchase', 'progress', 'activity')),
  content jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_memory_log_household_idx on ai_memory_log (household_id, created_at desc);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table profiles enable row level security;
alter table user_preferences enable row level security;
alter table households enable row level security;
alter table household_members enable row level security;
alter table checklist_items enable row level security;
alter table ai_memory_log enable row level security;
alter table checklist_catalog enable row level security;

create policy "profiles: self read/write" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "preferences: self read/write" on user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "catalog: readable by all authenticated users" on checklist_catalog
  for select using (auth.role() = 'authenticated');

create policy "households: members can read" on households
  for select using (
    exists (
      select 1 from household_members hm
      where hm.household_id = households.id and hm.user_id = auth.uid()
    )
  );

create policy "households: owner can update" on households
  for update using (owner_id = auth.uid());

create policy "households: authenticated users can create" on households
  for insert with check (owner_id = auth.uid());

create policy "household_members: members can read roster" on household_members
  for select using (
    exists (
      select 1 from household_members me
      where me.household_id = household_members.household_id and me.user_id = auth.uid()
    )
  );

create policy "household_members: self can join" on household_members
  for insert with check (user_id = auth.uid());

create policy "checklist_items: household members can read" on checklist_items
  for select using (
    exists (
      select 1 from household_members hm
      where hm.household_id = checklist_items.household_id and hm.user_id = auth.uid()
    )
  );

create policy "checklist_items: household members can write" on checklist_items
  for all using (
    exists (
      select 1 from household_members hm
      where hm.household_id = checklist_items.household_id and hm.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from household_members hm
      where hm.household_id = checklist_items.household_id and hm.user_id = auth.uid()
    )
  );

create policy "ai_memory_log: household members can read" on ai_memory_log
  for select using (
    exists (
      select 1 from household_members hm
      where hm.household_id = ai_memory_log.household_id and hm.user_id = auth.uid()
    )
  );

create policy "ai_memory_log: household members can insert" on ai_memory_log
  for insert with check (
    exists (
      select 1 from household_members hm
      where hm.household_id = ai_memory_log.household_id and hm.user_id = auth.uid()
    )
  );
