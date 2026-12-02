// =========================================================
// 로그인 / 회원가입 페이지 (login.html, signup.html 공통)
// 아이디 = 이메일, 비밀번호는 Supabase Auth 가 안전하게 보관합니다.
// =========================================================

(() => {
  const db = window.sb;
  const msg = document.getElementById('authMsg');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const HOME = 'index.html';

  const show = (text, type = 'error') => {
    msg.textContent = text;
    msg.className = `auth__msg auth__msg--${type}`;
    msg.hidden = !text;
  };

  // Supabase 영문 오류 → 한글 안내
  const translate = (error) => {
    const m = (error?.message || '').toLowerCase();
    if (m.includes('invalid login credentials')) return '아이디(이메일) 또는 비밀번호가 올바르지 않아요.';
    if (m.includes('email not confirmed')) return '메일 인증이 아직 안 됐어요. 받은 메일의 인증 링크를 먼저 눌러주세요.';
    if (m.includes('already registered')) return '이미 가입된 이메일이에요. 로그인해주세요.';
    if (m.includes('password should be at least')) return '비밀번호는 6자 이상이어야 해요.';
    if (m.includes('rate limit')) return '요청이 너무 많아요. 잠시 후 다시 시도해주세요.';
    if (m.includes('invalid') && m.includes('email')) return '이메일 형식이 올바르지 않아요.';
    if (m.includes('failed to fetch')) return '인터넷 연결을 확인해주세요.';
    return `문제가 생겼어요. (${error?.message || '알 수 없는 오류'})`;
  };

  const setBusy = (form, busy, label) => {
    const btn = form.querySelector('.auth__submit');
    btn.disabled = busy;
    btn.textContent = label;
  };

  if (!db) {
    show('Supabase 연결 정보가 없어요. js/config.js 를 확인해주세요.');
    return;
  }

  // 이미 로그인한 상태면 메인으로
  db.auth.getSession().then(({ data }) => {
    if (data.session) location.replace(HOME);
  });

  // ----- 로그인 -----
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = loginForm.email.value.trim();
    const password = loginForm.password.value;

    if (!email || !password) return show('아이디(이메일)와 비밀번호를 모두 입력해주세요.');

    show('');
    setBusy(loginForm, true, '로그인 중…');
    const { error } = await db.auth.signInWithPassword({ email, password });

    if (error) {
      setBusy(loginForm, false, '로그인');
      return show(translate(error));
    }
    location.replace(HOME); // 성공 → 메인 페이지
  });

  // ----- 소셜 로그인 (카카오 · 구글 · 네이버) -----
  const PROVIDER_NAME = { kakao: '카카오', google: '구글', naver: '네이버' };
  let enabledProviders = null; // Supabase 에서 켜져 있는 소셜 로그인 목록

  async function loadProviders() {
    if (enabledProviders) return enabledProviders;
    try {
      const { SUPABASE_URL, SUPABASE_KEY } = window.MELLOW_CONFIG;
      const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } });
      enabledProviders = (await res.json()).external || {};
    } catch { enabledProviders = {}; }
    return enabledProviders;
  }

  document.querySelectorAll('.social__btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const provider = btn.dataset.provider;
      const label = PROVIDER_NAME[provider];

      // 네이버는 Supabase 기본 기능에 없음 → 별도 서버 작업 필요
      if (provider === 'naver') {
        return show('네이버 로그인은 준비 중이에요. 카카오 또는 구글 로그인을 이용해주세요.');
      }
      // 소셜 로그인은 http(s) 주소에서만 동작 (Live Server 등)
      if (!location.protocol.startsWith('http')) {
        return show('소셜 로그인은 Live Server 등 http:// 주소로 열었을 때만 동작해요.');
      }
      const providers = await loadProviders();
      if (!providers[provider]) {
        return show(`${label} 로그인이 아직 설정되지 않았어요. (Supabase > Authentication > Providers 에서 켜주세요)`);
      }

      show('');
      btn.disabled = true;
      const { error } = await db.auth.signInWithOAuth({
        provider,
        options: { redirectTo: new URL(HOME, location.href).href }, // 로그인 후 메인으로
      });
      if (error) {
        btn.disabled = false;
        show(translate(error));
      }
      // 성공하면 카카오/구글 로그인 화면으로 이동 → 끝나면 메인으로 돌아옴
    });
  });

  // ----- 회원가입 -----
  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = signupForm.name.value.trim();
    const email = signupForm.email.value.trim();
    const password = signupForm.password.value;
    const password2 = signupForm.password2.value;

    if (!name || !email || !password) return show('모든 칸을 입력해주세요.');
    if (!signupForm.email.checkValidity()) return show('이메일 형식이 올바르지 않아요.');
    if (password.length < 6) return show('비밀번호는 6자 이상이어야 해요.');
    if (password !== password2) return show('비밀번호 확인이 일치하지 않아요.');

    show('');
    setBusy(signupForm, true, '가입 중…');

    const options = { data: { name } }; // 이름은 사용자 정보(user_metadata)에 저장
    if (location.protocol.startsWith('http')) {
      options.emailRedirectTo = new URL(HOME, location.href).href; // 인증 메일 링크 → 메인
    }
    const { data, error } = await db.auth.signUp({ email, password, options });

    if (error) {
      setBusy(signupForm, false, '가입하기');
      return show(translate(error));
    }

    // 메일 인증이 켜져 있으면, 이미 가입된 이메일도 '성공'처럼 응답이 옴 → identities 가 비어 있음
    if (data.user && data.user.identities?.length === 0) {
      setBusy(signupForm, false, '가입하기');
      return show('이미 가입된 이메일이에요. 로그인해주세요.');
    }

    // 메일 인증을 끈 경우 : 가입 완료 + 바로 로그인 상태 → 안내 후 메인으로
    if (data.session) {
      signupForm.querySelectorAll('input, button').forEach(el => { el.disabled = true; });
      signupForm.querySelector('.auth__submit').textContent = '가입 완료';
      show(`${name}님, 회원가입이 완료됐어요! 잠시 후 메인 화면으로 이동합니다.`, 'success');
      setTimeout(() => location.replace(HOME), 1500);
      return;
    }

    // 메일 인증을 켠 경우 : 메일 확인 안내
    signupForm.reset();
    setBusy(signupForm, false, '가입하기');
    show(`${email} 로 인증 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해주세요.`, 'success');
  });
})();
