// =========================================================
// 마이페이지 (mypage.html)
//  - 로그인하지 않았으면 로그인 페이지로 보냄
//  - 이름 · 이메일 · 가입일 표시
//  - 비밀번호 변경 (현재 비밀번호 확인 후 변경)
// =========================================================

(() => {
  const db = window.sb;
  const card = document.getElementById('mypage');
  const form = document.getElementById('passwordForm');
  const msg = document.getElementById('authMsg');
  const submit = form.querySelector('.auth__submit');

  const show = (text, type = 'error') => {
    msg.textContent = text;
    msg.className = `auth__msg auth__msg--${type}`;
    msg.hidden = !text;
  };

  const translate = (error) => {
    const m = (error?.message || '').toLowerCase();
    if (m.includes('invalid login credentials')) return '현재 비밀번호가 올바르지 않아요.';
    if (m.includes('different from the old')) return '새 비밀번호가 지금 비밀번호와 같아요. 다른 비밀번호를 입력해주세요.';
    if (m.includes('password should be at least')) return '새 비밀번호는 6자 이상이어야 해요.';
    if (m.includes('rate limit')) return '요청이 너무 많아요. 잠시 후 다시 시도해주세요.';
    if (m.includes('failed to fetch')) return '인터넷 연결을 확인해주세요.';
    return `문제가 생겼어요. (${error?.message || '알 수 없는 오류'})`;
  };

  if (!db) { location.replace('login.html'); return; }

  let user = null;

  // ----- 1. 로그인 확인 + 내 정보 표시 -----
  db.auth.getSession().then(({ data }) => {
    user = data.session?.user;
    if (!user) { location.replace('login.html'); return; } // 로그인 안 했으면 로그인 페이지로

    const name = window.displayName(user);
    const provider = window.loginProvider(user);
    document.getElementById('myName').textContent = name;
    document.getElementById('infoName').textContent = name;
    document.getElementById('infoEmail').textContent = user.email || '(이메일 정보 없음)';

    // 카카오 · 구글로 가입한 회원은 비밀번호가 없음 → 변경 폼 대신 안내
    if (provider !== 'email') {
      const label = { kakao: '카카오', google: '구글' }[provider] || provider;
      form.replaceChildren();
      const note = document.createElement('p');
      note.className = 'auth__msg auth__msg--success';
      note.textContent = `${label} 계정으로 로그인했어요. 비밀번호는 ${label}에서 관리해주세요.`;
      form.append(note);
    }
    document.getElementById('infoJoined').textContent =
      new Date(user.created_at).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

    card.hidden = false;
  });

  // ----- 2. 비밀번호 변경 -----
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const current = form.current.value;
    const password = form.password.value;
    const password2 = form.password2.value;

    if (!current || !password || !password2) return show('모든 칸을 입력해주세요.');
    if (password.length < 6) return show('새 비밀번호는 6자 이상이어야 해요.');
    if (password !== password2) return show('새 비밀번호 확인이 일치하지 않아요.');
    if (password === current) return show('새 비밀번호가 지금 비밀번호와 같아요.');

    show('');
    submit.disabled = true;
    submit.textContent = '변경 중…';

    // (1) 본인 확인: 현재 비밀번호로 다시 로그인해 봄
    const check = await db.auth.signInWithPassword({ email: user.email, password: current });
    // (2) 확인되면 새 비밀번호로 변경
    const { error } = check.error ? check : await db.auth.updateUser({ password });

    submit.disabled = false;
    submit.textContent = '비밀번호 변경';

    if (error) return show(translate(error));
    form.reset();
    show('비밀번호가 변경됐어요. 다음 로그인부터 새 비밀번호를 사용해주세요.', 'success');
  });

  // ----- 3. 로그아웃 -----
  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await db.auth.signOut();
    location.replace('index.html');
  });
})();
