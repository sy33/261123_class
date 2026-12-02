-- =========================================================
-- 06. 회원 정보 표(profiles) 만들기
-- 사용법: SQL Editor 에 전체 붙여넣고 Run (여러 번 실행해도 안전)
--
-- 회원가입을 하면 Supabase 는 계정을 Authentication > Users 에 저장합니다.
-- 이 파일을 실행하면 가입할 때마다 이름·이메일·가입일이
-- Table Editor 의 profiles 표에도 자동으로 한 줄씩 추가됩니다.
-- (비밀번호는 Supabase 가 암호화해서 따로 보관하며, 이 표에는 저장되지 않습니다)
-- =========================================================

-- 1) 회원 정보 표
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  name       text,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'MELLOW BEAN 회원 정보 (가입 시 자동 생성)';

-- 2) 보안: 로그인한 회원은 '자기 정보만' 보고 수정 가능
alter table public.profiles enable row level security;
grant select, update on public.profiles to authenticated;

drop policy if exists "본인 정보만 보기" on public.profiles;
create policy "본인 정보만 보기" on public.profiles
  for select to authenticated using (auth.uid() = id);

drop policy if exists "본인 정보만 수정" on public.profiles;
create policy "본인 정보만 수정" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 3) 가입하면 자동으로 profiles 에 추가하는 함수 + 트리거
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) 이 파일을 실행하기 전에 이미 가입한 회원도 profiles 에 채워 넣기
insert into public.profiles (id, email, name, created_at)
select id, email, raw_user_meta_data ->> 'name', created_at
from auth.users
on conflict (id) do nothing;

-- 확인: 회원 목록
select name, email, created_at from public.profiles order by created_at desc;
