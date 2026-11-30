-- =========================================================
-- 02. 현재 사이트의 메뉴 4개 넣기
-- 사용법: 01번 실행 후, SQL Editor 에 전체 붙여넣고 Run
-- 같은 영문 이름(name_en)이 이미 있으면 건너뛰므로 중복되지 않습니다.
-- =========================================================

insert into public.menus (sort_order, name_en, name_ko, description, price, image_url) values
  (1, 'Cafe Latte',       '카페라떼',   '고소한 원두와 부드러운 우유가 만난 가장 기본의 맛.', 5500, 'images/cafe-latte.jpg'),
  (2, 'Strawberry Latte', '딸기라떼',   '직접 만든 딸기청으로 달콤하고 상큼하게.',           6500, 'images/strawberry-latte.jpg'),
  (3, 'Lemonade',         '레몬에이드', '톡 쏘는 탄산과 레몬으로 기분까지 산뜻하게.',         6000, 'images/lemonade.jpg'),
  (4, 'Tiramisu',         '티라미수',   '진한 에스프레소와 마스카포네 크림의 조화.',          7000, 'images/tiramisu.jpg')
on conflict (name_en) do nothing;

-- 확인: 넣은 메뉴를 순서대로 보여줍니다
select sort_order, name_en, name_ko, price, is_visible
from public.menus
order by sort_order;
