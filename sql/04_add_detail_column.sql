-- =========================================================
-- 04. 팝업용 '상세 설명' 칸 추가
-- 사용법: 03번 실행 후, SQL Editor 에 전체 붙여넣고 Run
-- 여러 번 실행해도 안전합니다.
--
-- description : 짧은 한 줄 설명
-- detail      : 메뉴를 클릭했을 때 팝업에 나오는 긴 설명 (비워두면 description 이 대신 나옴)
-- =========================================================

alter table public.menus add column if not exists detail text;

update public.menus set detail =
  '산미가 적고 고소한 하우스 블렌드 원두로 추출한 에스프레소에 부드럽게 스팀한 우유를 더했습니다. 매일 아침 바리스타가 직접 그리는 라떼아트와 함께 즐겨보세요.'
where name_en = 'Cafe Latte' and detail is null;

update public.menus set detail =
  '제철 생딸기를 설탕과 함께 직접 숙성한 수제 딸기청에 차가운 우유를 부었습니다. 씹히는 딸기 과육과 은은한 단맛이 특징이에요. (커피 없음)'
where name_en = 'Strawberry Latte' and detail is null;

update public.menus set detail =
  '레몬을 직접 짜서 만든 레몬청에 탄산수를 가득 채웠습니다. 상큼하고 청량해서 디저트와도 잘 어울려요.'
where name_en = 'Lemonade' and detail is null;

update public.menus set detail =
  '에스프레소에 촉촉하게 적신 레이디핑거 위에 이탈리아산 마스카포네 크림을 층층이 쌓고, 초콜릿 셰이빙으로 마무리했습니다. 매장에서 매일 소량만 만들어요.'
where name_en = 'Tiramisu' and detail is null;

select sort_order, name_en, left(detail, 30) as detail_preview
from public.menus
order by sort_order;
