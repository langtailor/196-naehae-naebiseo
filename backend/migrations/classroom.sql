-- Supabase SQL Editor. 기존 회원 행과 테이블 소유권을 유지한다.
begin;
create schema if not exists classroom_private;
revoke all on schema classroom_private from public, anon, authenticated;
create table if not exists classroom_private.state (
    scope text primary key, revision bigint not null, body jsonb not null
);
revoke all on classroom_private.state from public, anon, authenticated;

-- 대소문자를 구분하는 "Users"를 우선하고, 따옴표 없이 생성된 users도 지원한다.
do $$
declare source regclass := coalesce(to_regclass('public."Users"'), to_regclass('public.users'));
begin
 if source is null then raise exception 'Missing public.Users'; end if;
 execute format('create or replace view classroom_private.roster as
   select id,name,email,team,role,status,avatar_id,last_login_at,password_hash from %s',source);
end $$;
revoke all on classroom_private.roster from public,anon,authenticated;

-- 서버 전용. 인증 중인 한 명의 해시만 읽고 일반 명단에는 설정 여부만 포함한다.
create or replace function public.classroom_read(p_scope text, p_email text default null)
returns jsonb language sql security definer set search_path = '' as $$
 select jsonb_build_object(
   'revision', coalesce((select revision from classroom_private.state where scope=p_scope),0),
   'body', coalesce((select body from classroom_private.state where scope=p_scope),'{}'::jsonb),
   'users', coalesce((select jsonb_agg(jsonb_build_object(
     'id',u.id::text, 'name',u.name, 'email',lower(trim(u.email)), 'team',u.team,
     'role',u.role, 'status',u.status, 'avatar_id',u.avatar_id, 'last_login_at',u.last_login_at,
     'configured',nullif(u.password_hash,'') is not null,
     'password_hash',case when p_email is not null then u.password_hash end
   ) order by u.id) from classroom_private.roster u
   where p_email is null or lower(trim(u.email))=p_email),'[]'::jsonb)
 )
$$;

-- 18명 규모에서 동시 수정이 겹치면 서버가 최신 스냅샷으로 다시 처리한다.
create or replace function public.classroom_write(
 p_scope text, p_revision bigint, p_body jsonb, p_user text default null,
 p_hash text default null, p_login boolean default false
) returns boolean language plpgsql security definer set search_path = '' as $$
begin
 if p_revision=0 then
   insert into classroom_private.state values(p_scope,1,p_body) on conflict do nothing;
 else
   update classroom_private.state set body=p_body,revision=revision+1
     where scope=p_scope and revision=p_revision;
 end if;
 if not found then return false; end if;
 if p_user is not null then
   update classroom_private.roster set password_hash=coalesce(p_hash,password_hash),
     last_login_at=case when p_login then now() else last_login_at end
   where id::text=p_user;
   if not found then raise exception 'missing classroom user'; end if;
 end if;
 return true;
end $$;

revoke all on function public.classroom_read(text,text),public.classroom_write(text,bigint,jsonb,text,text,boolean) from public,anon,authenticated;
grant execute on function public.classroom_read(text,text),public.classroom_write(text,bigint,jsonb,text,text,boolean) to service_role;
commit;
