// =========================================================
// 메인 페이지 우측 상단 로그인 버튼
//  - 로그아웃 상태 : [로그인]
//  - 로그인 상태   : 홍길동님(→ mypage.html) [로그아웃]
// =========================================================

(() => {
  const box = document.getElementById('navAuth');
  const db = window.sb;
  if (!box || !db) return;

  function render(user) {
    box.replaceChildren();

    if (!user) {
      const a = document.createElement('a');
      a.href = 'login.html';
      a.className = 'nav__auth-btn';
      a.textContent = '로그인';
      box.append(a);
      return;
    }

    const name = window.displayName(user);
    const hello = document.createElement('a'); // 이름 클릭 → 마이페이지
    hello.href = 'mypage.html';
    hello.className = 'nav__auth-name';
    hello.title = '마이페이지';
    hello.textContent = `${name}님`;

    const out = document.createElement('button');
    out.type = 'button';
    out.className = 'nav__auth-btn';
    out.textContent = '로그아웃';
    out.addEventListener('click', async () => {
      out.disabled = true;
      await db.auth.signOut();
    });

    box.append(hello, out);
  }

  db.auth.getSession().then(({ data }) => render(data.session?.user ?? null));
  db.auth.onAuthStateChange((_event, session) => render(session?.user ?? null));
})();
