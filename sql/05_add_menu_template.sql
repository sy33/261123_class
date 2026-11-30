-- =========================================================
-- 05. 메뉴 추가 / 수정 / 숨기기 템플릿
-- 필요한 부분만 복사해서 값을 바꾼 뒤 SQL Editor 에서 Run 하세요.
-- 사이트는 새로고침하면 바로 반영됩니다.
--
-- 화면 규칙: 한 줄에 4개씩, 한 페이지에 12개까지.
--           13번째 메뉴부터는 자동으로 2페이지가 생깁니다.
-- =========================================================


-- ---------------------------------------------------------
-- [A] 메뉴 1개 추가하기
--   sort_order : 화면 순서 (작은 숫자가 앞)
--   price      : 숫자만 (쉼표 X)
--   image_url  : images 폴더에 사진을 넣고 경로를 적기
-- ---------------------------------------------------------
insert into public.menus (sort_order, name_en, name_ko, description, detail, price, image_url)
values (
  5,                                   -- 순서
  'Americano',                         -- 영문 이름 (다른 메뉴와 겹치면 안 됨)
  '아메리카노',                          -- 한글 이름
  '깔끔하고 진한 기본 커피.',              -- 한 줄 설명
  '하우스 블렌드 원두로 내린 에스프레소에 물을 더한 깔끔한 커피입니다.', -- 팝업 상세 설명
  4500,                                -- 가격
  'images/americano.jpg'               -- 사진 경로
);


-- ---------------------------------------------------------
-- [B] 메뉴 여러 개 한 번에 추가하기
-- ---------------------------------------------------------
-- insert into public.menus (sort_order, name_en, name_ko, description, detail, price, image_url) values
--   (6, 'Vanilla Latte', '바닐라라떼', '달콤한 바닐라 향.',   null, 6000, 'images/vanilla-latte.jpg'),
--   (7, 'Cheesecake',    '치즈케이크', '진하고 부드러운 맛.', null, 6500, 'images/cheesecake.jpg');


-- ---------------------------------------------------------
-- [C] 가격 / 설명 수정하기
-- ---------------------------------------------------------
-- update public.menus set price = 6000 where name_en = 'Cafe Latte';
-- update public.menus set description = '새 설명' where name_en = 'Cafe Latte';


-- ---------------------------------------------------------
-- [D] 품절 등으로 잠시 숨기기 / 다시 보이기
-- ---------------------------------------------------------
-- update public.menus set is_visible = false where name_en = 'Lemonade';
-- update public.menus set is_visible = true  where name_en = 'Lemonade';


-- ---------------------------------------------------------
-- [E] 메뉴 완전히 삭제하기 (되돌릴 수 없어요!)
-- ---------------------------------------------------------
-- delete from public.menus where name_en = 'Americano';


-- ---------------------------------------------------------
-- 확인: 전체 메뉴 목록 보기
-- ---------------------------------------------------------
select sort_order, name_en, name_ko, price, is_visible
from public.menus
order by sort_order, id;
