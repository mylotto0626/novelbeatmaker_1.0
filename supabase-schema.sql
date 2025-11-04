-- profiles: plan 상태
create table if not exists profiles (
  email text primary key,
  plan text not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- usage_logs: 무료 사용량 기록(일별)
create table if not exists usage_logs (
  id uuid primary key default gen_random_uuid(),
  email text,
  ip text,
  created_at timestamptz not null default now()
);
create index if not exists idx_usage_logs_email_date on usage_logs(email, created_at);
create index if not exists idx_usage_logs_ip_date on usage_logs(ip, created_at);

-- generations: Pro 자동 저장용
create table if not exists generations (
  id uuid primary key default gen_random_uuid(),
  email text,
  genre text,
  tone text,
  title text,
  result jsonb,
  created_at timestamptz not null default now()
);

-- (MVP는 RLS 없이 시작. 추후 ON 권장)

