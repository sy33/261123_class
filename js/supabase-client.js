// =========================================================
// Supabase 연결 (모든 페이지 공통)
// config.js 다음, 다른 js 파일보다 먼저 불러옵니다.
// 다른 파일에서는 window.sb 로 사용합니다.
// =========================================================

(() => {
  const c = window.MELLOW_CONFIG || {};
  const ready = window.supabase && c.SUPABASE_KEY && !c.SUPABASE_KEY.startsWith('여기에');
  window.sb = ready ? window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_KEY) : null;
  if (!ready) console.warn('[Supabase] js/config.js 의 연결 정보를 확인하세요.');

  // 화면에 보여줄 이름 (이메일 가입 · 카카오 · 구글 모두 대응)
  window.displayName = (user) => {
    const m = user?.user_metadata || {};
    return m.name || m.full_name || m.nickname || m.user_name || user?.email?.split('@')[0] || '회원';
  };
  // 로그인 방식: 'email' | 'kakao' | 'google' …
  window.loginProvider = (user) => user?.app_metadata?.provider || 'email';
})();
