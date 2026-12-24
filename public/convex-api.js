// Stay On Lounge Convex HTTP API bridge (gracefully degrades to local preview mode when unconfigured).
const convexApi = (() => {
  const TOKEN_KEY = 'stayon_session_token';
  const metaEl =
    typeof document !== 'undefined' && typeof document.querySelector === 'function'
      ? document.querySelector('meta[name="convex-site-url"]')
      : null;
  const rawUrl = (metaEl && metaEl.content ? String(metaEl.content) : '').trim();
  const siteUrl = /^https?:\/\//.test(rawUrl) ? rawUrl.replace(/\/+$/, '') : '';
  const isConnected = Boolean(siteUrl);

  const storage = () => {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  };

  const getToken = () => {
    const s = storage();
    return s ? s.getItem(TOKEN_KEY) || '' : '';
  };

  const setToken = (token) => {
    const s = storage();
    if (!s) return;
    if (token) s.setItem(TOKEN_KEY, token);
    else s.removeItem(TOKEN_KEY);
  };

  const clearToken = () => setToken('');

  const esc = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const request = async (path, { method = 'POST', body = undefined, auth = true } = {}) => {
    if (!isConnected || typeof fetch !== 'function') {
      return { ok: false, status: 0, data: { success: false, message: '서버 연결이 설정되지 않았습니다.' } };
    }
    const headers = { 'Content-Type': 'application/json' };
    const token = auth ? getToken() : '';
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const res = await fetch(`${siteUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      let data = null;
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (res.status === 401 && token && path !== '/login' && path !== '/register') {
        clearToken();
      }
      return { ok: res.ok, status: res.status, data };
    } catch {
      return {
        ok: false,
        status: 0,
        data: { success: false, message: '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      };
    }
  };

  const apiObj = {
    isConnected,
    siteUrl,
    esc,
    getToken,
    setToken,
    clearToken,
    register: (payload) => request('/register', { body: payload, auth: false }),
    login: (email, password) => request('/login', { body: { email, password }, auth: false }),
    logout: () => request('/logout', { body: {} }),
    getMe: () => request('/getMe', { body: {} }),
    getSavedBenefits: () => request('/getSavedBenefits', { body: {} }),
    toggleSavedBenefit: (benefitIndex) => request('/toggleSavedBenefit', { body: { benefitIndex } }),
    submitConsultation: (payload) => request('/submitConsultation', { body: payload }),
    submitInquiry: (payload) => request('/submitInquiry', { body: payload }),
    getMyRecords: () => request('/getMyRecords', { body: {} }),
    getNotifications: () => request('/getNotifications', { body: {} }),
    markAllNotificationsRead: () => request('/markAllNotificationsRead', { body: {} }),
  };

  if (typeof window !== 'undefined') {
    window.stayonApi = apiObj;
  }
  return apiObj;
})();
