// =========================================================
// MELLOW BEAN — 메뉴 (Supabase 연동)
//  - menus 테이블에서 보이는 메뉴(is_visible = true)를 불러옴
//  - 한 줄 4개, 한 페이지 12개, 넘치면 페이지 번호 생성
//  - 카드를 누르면 상세 팝업
// =========================================================

(() => {
  const PER_PAGE = window.MELLOW_CONFIG?.MENUS_PER_PAGE || 12;

  const grid = document.getElementById('menuGrid');
  const statusEl = document.getElementById('menuStatus');
  const pager = document.getElementById('pagination');
  const menuSection = document.getElementById('menu');

  const modal = document.getElementById('menuModal');
  const modalImg = document.getElementById('modalImg');
  const modalNo = document.getElementById('modalNo');
  const modalName = document.getElementById('modalName');
  const modalKr = document.getElementById('modalKr');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');

  let currentPage = 1;
  let lastTrigger = null; // 팝업을 닫으면 원래 카드로 포커스 되돌리기

  const formatPrice = (n) => Number(n).toLocaleString('ko-KR');
  const pad2 = (n) => String(n).padStart(2, '0');

  const showStatus = (msg) => {
    statusEl.textContent = msg;
    statusEl.hidden = !msg;
  };

  // ----- 연결 정보 확인 -----
  const db = window.sb; // js/supabase-client.js 에서 만든 공통 연결
  if (!db) {
    showStatus('메뉴를 불러올 수 없어요. js/config.js 에 Supabase 공개용 키를 넣어주세요.');
    return;
  }

  // ----- 1. 메뉴 불러오기 (해당 페이지 12개만) -----
  async function loadPage(page, { scroll = false } = {}) {
    const from = (page - 1) * PER_PAGE;
    const to = from + PER_PAGE - 1;

    const { data, count, error } = await db
      .from('menus')
      .select('*', { count: 'exact' }) // detail 칸이 아직 없어도 오류 나지 않게 전체 선택
      .eq('is_visible', true)
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to);

    if (error) {
      console.error('[Supabase]', error);
      showStatus('메뉴를 불러오지 못했어요. 잠시 후 다시 시도해주세요.');
      return;
    }

    const totalPages = Math.max(1, Math.ceil((count || 0) / PER_PAGE));
    // 메뉴가 줄어서 현재 페이지가 사라졌으면 마지막 페이지로
    if (page > totalPages) return loadPage(totalPages, { scroll });

    currentPage = page;
    showStatus(data.length ? '' : '준비 중인 메뉴입니다.');
    renderCards(data, from);
    renderPager(totalPages);

    if (scroll) menuSection.scrollIntoView({ behavior: 'smooth' });
  }

  // ----- 2. 카드 그리기 -----
  function renderCards(menus, offset) {
    grid.replaceChildren();

    menus.forEach((m, i) => {
      const number = pad2(offset + i + 1);

      const li = document.createElement('li');
      li.className = 'menu-card reveal';
      li.style.transitionDelay = `${(i % 4) * 0.08}s`; // 한 줄 안에서 차례로 등장

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-card__btn';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', `${m.name_ko} 상세 보기`);

      const photo = document.createElement('span');
      photo.className = 'menu-card__photo';
      if (m.image_url) {
        const img = document.createElement('img');
        img.src = m.image_url;
        img.alt = m.name_ko;
        img.loading = 'lazy';
        photo.append(img);
      } else {
        photo.classList.add('is-empty'); // 사진 없는 메뉴 → 빈 카드
      }

      const no = el('span', 'menu-card__no', number);
      const name = el('span', 'menu-card__name', m.name_en);
      const kr = el('span', 'menu-card__kr', m.name_ko);
      const price = el('span', 'menu-card__price', formatPrice(m.price));

      btn.append(photo, no, name, kr, price);
      btn.addEventListener('click', () => openModal(m, number, btn));
      li.append(btn);
      grid.append(li);
    });

    window.observeReveal(grid.querySelectorAll('.reveal'));
  }

  // textContent 로만 넣어서 DB 내용이 HTML 로 실행되지 않게 함
  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text ?? '';
    return node;
  }

  // ----- 3. 페이지 번호 -----
  function renderPager(totalPages) {
    pager.replaceChildren();
    if (totalPages <= 1) { pager.hidden = true; return; }
    pager.hidden = false;

    const addBtn = (label, page, { current = false, disabled = false, aria } = {}) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pagination__btn';
      b.textContent = label;
      b.disabled = disabled;
      if (aria) b.setAttribute('aria-label', aria);
      if (current) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => loadPage(page, { scroll: true }));
      pager.append(b);
    };

    addBtn('‹', currentPage - 1, { disabled: currentPage === 1, aria: '이전 페이지' });
    for (let p = 1; p <= totalPages; p++) {
      addBtn(String(p), p, { current: p === currentPage, aria: `${p}페이지` });
    }
    addBtn('›', currentPage + 1, { disabled: currentPage === totalPages, aria: '다음 페이지' });
  }

  // ----- 4. 상세 팝업 -----
  function openModal(m, number, trigger) {
    lastTrigger = trigger;
    modalImg.hidden = !m.image_url;
    modalImg.parentElement.classList.toggle('is-empty', !m.image_url);
    if (m.image_url) { modalImg.src = m.image_url; modalImg.alt = m.name_ko; }
    modalNo.textContent = number;
    modalName.textContent = m.name_en;
    modalKr.textContent = m.name_ko;
    modalDesc.textContent = m.detail || m.description || '';
    modalPrice.textContent = formatPrice(m.price);

    modal.showModal();
    document.body.classList.add('no-scroll');
  }

  document.getElementById('modalClose').addEventListener('click', () => modal.close());
  // 팝업 바깥(어두운 배경) 클릭 시 닫기
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  // ESC 로 닫힐 때도 포함해서 정리
  modal.addEventListener('close', () => {
    document.body.classList.remove('no-scroll');
    lastTrigger?.focus();
  });

  loadPage(1);
})();
