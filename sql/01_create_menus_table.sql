-- =========================================================
-- 01. 메뉴 표(테이블) 만들기
-- 사용법: Supabase > SQL Editor > New query 에 전체 붙여넣고 Run
-- 여러 번 실행해도 안전합니다. (이미 있으면 건너뜀)
-- =========================================================

create table if not exists public.menus (
  id          bigint generated always as identity primary key,
  sort_order  int         not null default 0,      -- 화면 순서 (01, 02 …)
  name_en     text        not null unique,         -- 영문 이름 (예: Cafe Latte)
  name_ko     text        not null,                -- 한글 이름 (예: 카페라떼)
  description text,                                -- 한 줄 설명
  price       int         not null check (price >= 0), -- 가격 (원, 숫자만)
  image_url   text,                                -- 사진 경로 (예: images/cafe-latte.jpg)
  is_visible  boolean     not null default true,   -- false 로 바꾸면 사이트에서 숨김 (품절 등)
  created_at  timestamptz not null default now()
);

comment on table public.menus is 'MELLOW BEAN 대표 메뉴';
