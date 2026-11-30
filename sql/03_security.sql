-- =========================================================
-- 03. 보안 설정
-- 사용법: 02번 실행 후, SQL Editor 에 전체 붙여넣고 Run
--
-- 웹사이트 방문자는 "보이는 메뉴를 읽기"만 할 수 있습니다.
-- 메뉴 추가·수정·삭제는 Supabase 화면(Table Editor)에서만 할 수 있습니다.
-- =========================================================

-- 1) 보안 잠금 켜기 : 기본적으로 아무도 접근 못 하게 잠금
alter table public.menus enable row level security;

-- 2) 사이트(방문자)에게 '읽기' 권한만 주기
grant select on public.menus to anon, authenticated;

-- 3) 읽기 규칙 : 숨김(is_visible = false)이 아닌 메뉴만 보이게
drop policy if exists "방문자는 보이는 메뉴만 읽기" on public.menus;
create policy "방문자는 보이는 메뉴만 읽기"
  on public.menus
  for select
  to anon, authenticated
  using (is_visible = true);
