-- Supabase SQL Editor. 게임개발실 루틴 프롬프트 저장 테이블.
-- RLS를 켜고 정책을 두지 않으므로 백엔드 서버 전용 키(SUPABASE_SECRET_KEY)로만 접근할 수 있다.
begin;
create table if not exists public.game_dev_prompts (
    id bigint generated always as identity primary key,
    title text not null check (char_length(title) between 1 and 100),
    content text not null check (char_length(content) between 1 and 10000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
alter table public.game_dev_prompts enable row level security;
revoke all on public.game_dev_prompts from anon, authenticated;
commit;

-- PostgREST가 새 테이블을 바로 인식하도록 스키마 캐시를 갱신한다.
notify pgrst, 'reload schema';
