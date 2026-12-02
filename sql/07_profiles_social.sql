-- =========================================================
-- 07. 소셜 로그인(카카오 · 구글) 회원도 profiles 에 이름 저장
-- 사용법: 06번 실행 후, SQL Editor 에 전체 붙여넣고 Run (여러 번 실행해도 안전)
--
-- 카카오/구글은 이름을 name 이 아닌 full_name, nickname 등으로 보내기도 해서
-- 있는 값을 순서대로 찾아 저장하도록 06번의 함수를 바꿉니다.
-- 로그인 방식(provider)도 함께 저장합니다.
-- =========================================================

alter table public.profiles add column if not exists provider text default 'email';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name, provider)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'nickname',
      new.raw_user_meta_data ->> 'user_name'
    ),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 확인
select name, email, provider, created_at from public.profiles order by created_at desc;
