const initAdmin = () => {
  // Elements
  const loginWrapper = document.getElementById('loginWrapper');
  const sidebarNode = document.getElementById('sidebarNode');
  const mainConsoleNode = document.getElementById('mainConsoleNode');
  
  const loginForm = document.getElementById('loginForm');
  const logoutBtn = document.getElementById('logoutBtn');
  
  const menuBtnList = document.getElementById('menuBtnList');
  const menuBtnInquiry = document.getElementById('menuBtnInquiry');
  const menuBtnPopups = document.getElementById('menuBtnPopups');
  const menuBtnPassword = document.getElementById('menuBtnPassword');
  const panelList = document.getElementById('panelList');
  const panelInquiry = document.getElementById('panelInquiry');
  const panelPopups = document.getElementById('panelPopups');
  const panelPassword = document.getElementById('panelPassword');
  const breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
  
  const tableBody = document.getElementById('tableBody');
  const searchInput = document.getElementById('searchInput');
  const filterBenefit = document.getElementById('filterBenefit');
  const filterStatus = document.getElementById('filterStatus');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const pwdChangeForm = document.getElementById('pwdChangeForm');
  
  const kpiTotal = document.getElementById('kpiTotal');
  const kpiPending = document.getElementById('kpiPending');
  const kpiJoined = document.getElementById('kpiJoined');
  
  // Inquiry elements
  const inquiryTableBody = document.getElementById('inquiryTableBody');
  const inquirySearchInput = document.getElementById('inquirySearchInput');
  const filterInquiryStatus = document.getElementById('filterInquiryStatus');
  const clearAllInquiriesBtn = document.getElementById('clearAllInquiriesBtn');
  
  const kpiInquiryTotal = document.getElementById('kpiInquiryTotal');
  const kpiInquiryPending = document.getElementById('kpiInquiryPending');
  const kpiInquiryCompleted = document.getElementById('kpiInquiryCompleted');
  
  const liveTimeClock = document.getElementById('liveTimeClock');

  // Convex Integration Configuration (dev build -> dev deployment, prod build -> prod deployment)
  const CONVEX_SITE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CONVEX_SITE_URL
    ? import.meta.env.VITE_CONVEX_SITE_URL.trim().replace(/\/+$/, '')
    : '');
  const APP_ENV = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_APP_ENV
    ? String(import.meta.env.VITE_APP_ENV).trim().toLowerCase()
    : 'development');
  const IS_CONVEX_CONNECTED = Boolean(CONVEX_SITE_URL);
  const ADMIN_TOKEN_KEY = 'stayon_admin_token';
  const getAdminToken = () => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  const setAdminToken = (token) => {
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  };
  const adminAuthHeaders = (withJson = false) => {
    const headers = withJson ? { 'Content-Type': 'application/json' } : {};
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const envBadge = document.getElementById('adminEnvBadge');
  if (envBadge) {
    const envLabel = APP_ENV === 'production' ? '운영 서버' : '개발 서버';
    envBadge.textContent = IS_CONVEX_CONNECTED
      ? `${envLabel} 연결 (${CONVEX_SITE_URL.replace(/^https?:\/\//, '')})`
      : 'Convex 서버 URL이 설정되지 않았습니다.';
  }

  let activeConsultations = [];
  let activeInquiries = [];
  let currentAdminUser = null;
  let lastServerError = '';

  async function fetchCurrentAdminUser() {
    if (!IS_CONVEX_CONNECTED || !getAdminToken()) return null;
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/getMe`, {
        method: 'POST',
        headers: adminAuthHeaders(true),
        body: '{}'
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return null;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.user) {
        currentAdminUser = data.user;
        return currentAdminUser;
      }
    } catch (err) {
      console.warn('[admin] fetchCurrentAdminUser failed:', err);
    }
    return null;
  }

  function showServerError(message) {
    lastServerError = message || '';
    if (!lastServerError) return;
    console.warn('[admin]', lastServerError);
  }

  async function handleAdminAuthFailure() {
    setAdminToken('');
    sessionStorage.removeItem('stayon_admin_logged_in');
    currentAdminUser = null;
    activeConsultations = [];
    activeInquiries = [];
    hideDashboard();
    const errEl = document.getElementById('loginError');
    if (errEl) {
      errEl.textContent = '관리자 권한이 필요하거나 세션이 만료되었습니다. 관리자 계정(role: admin)으로 다시 로그인해 주세요.';
      errEl.style.display = 'block';
    }
  }

  async function fetchConsultations() {
    if (!IS_CONVEX_CONNECTED) {
      activeConsultations = [];
      showServerError('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/getConsultations`, {
        headers: adminAuthHeaders(false)
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        activeConsultations = [];
        showServerError('상담 내역을 서버에서 불러오지 못했습니다.');
        return;
      }
      const data = await res.json();
      activeConsultations = (Array.isArray(data) ? data : []).map(item => ({
        id: item._id,
        userName: item.userName,
        userPhone: item.userPhone,
        interestBenefit: item.interestBenefit,
        consultTime: item.consultTime,
        status: item.status || '대기중',
        date: item.date
      }));
      lastServerError = '';
    } catch (e) {
      activeConsultations = [];
      console.error('Error fetching consultations from Convex:', e);
      showServerError('서버와 통신할 수 없습니다.');
    }
  }

  async function fetchInquiries() {
    if (!IS_CONVEX_CONNECTED) {
      activeInquiries = [];
      showServerError('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/getInquiries`, {
        headers: adminAuthHeaders(false)
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        activeInquiries = [];
        showServerError('1:1 문의 내역을 서버에서 불러오지 못했습니다.');
        return;
      }
      const data = await res.json();
      activeInquiries = (Array.isArray(data) ? data : []).map(item => ({
        id: item._id,
        userName: item.userName,
        userPhone: item.userPhone,
        message: item.message,
        status: item.status || '대기중',
        date: item.date
      }));
      lastServerError = '';
    } catch (e) {
      activeInquiries = [];
      console.error('Error fetching inquiries from Convex:', e);
      showServerError('서버와 통신할 수 없습니다.');
    }
  }

  // Live clock updates
  function updateClock() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    liveTimeClock.textContent = `${yyyy}-${mm}-${dd} ${hh}:${min}`;
  }
  setInterval(updateClock, 1000);
  updateClock();

  // Session Verification (server token required)
  const isAdminSessionActive = Boolean(getAdminToken()) && sessionStorage.getItem('stayon_admin_logged_in') === 'true';
  if (isAdminSessionActive) {
    showDashboard();
  }

  // Form Handler: Server-backed Admin Login
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errEl = document.getElementById('loginError');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const showLoginErr = (msg) => {
      if (errEl) {
        errEl.textContent = msg || '';
        errEl.style.display = msg ? 'block' : 'none';
      } else if (msg) {
        alert(msg);
      }
    };

    showLoginErr('');
    if (!IS_CONVEX_CONNECTED) {
      showLoginErr('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'SIGNING IN...'; }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.sessionToken) {
        showLoginErr(data.message || '아이디 또는 비밀번호가 올바르지 않습니다.');
        return;
      }
      if (!data.user || data.user.role !== 'admin') {
        await fetch(`${CONVEX_SITE_URL}/logout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.sessionToken}` },
          body: '{}'
        }).catch(() => {});
        showLoginErr('관리자 권한(role: admin)이 없는 계정입니다.');
        return;
      }
      currentAdminUser = data.user;
      setAdminToken(data.sessionToken);
      sessionStorage.setItem('stayon_admin_logged_in', 'true');
      showDashboard();
    } catch (err) {
      console.error('Admin login error:', err);
      showLoginErr('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'SIGN IN'; }
    }
  });

  // Event Handler: Logout
  const handleLogout = async () => {
    const token = getAdminToken();
    if (IS_CONVEX_CONNECTED && token) {
      await fetch(`${CONVEX_SITE_URL}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: '{}'
      }).catch(() => {});
    }
    setAdminToken('');
    sessionStorage.removeItem('stayon_admin_logged_in');
    currentAdminUser = null;
    activeConsultations = [];
    activeInquiries = [];
    hideDashboard();
  };
  logoutBtn.addEventListener('click', handleLogout);
  
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
  if (mobileLogoutBtn) {
    mobileLogoutBtn.addEventListener('click', handleLogout);
  }
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const adminExitConfirmModal = document.getElementById('adminExitConfirmModal');
  const adminCancelExitBtn = document.getElementById('adminCancelExitBtn');
  const adminConfirmExitBtn = document.getElementById('adminConfirmExitBtn');

  let currentAdminTab = 'list';
  let adminPendingBack = 0;
  let adminIgnorePopstate = 0;
  let adminBackTimer = null;
  let adminGuardActivated = false;
  let adminConfirmedExit = false;

  const flushAdminBack = () => {
    adminBackTimer = null;
    if (adminPendingBack > 0) {
      const steps = adminPendingBack;
      adminPendingBack = 0;
      adminIgnorePopstate += steps;
      history.go(-steps);
    }
  };

  const scheduleAdminBack = () => {
    adminPendingBack += 1;
    if (!adminBackTimer) {
      adminBackTimer = setTimeout(flushAdminBack, 0);
    }
  };

  const pushOrReplaceAdminState = (stateObj) => {
    if (adminPendingBack > 0) {
      adminPendingBack -= 1;
      history.replaceState(stateObj, '', location.href);
    } else {
      history.pushState(stateObj, '', location.href);
    }
  };

  if (!history.state || (!history.state.__hdoneAdminRoot && !history.state.__hdoneAdminGuard && !history.state.__hdoneAdminTab && !history.state.__hdoneAdminSidebar)) {
    history.replaceState({ __hdoneAdminRoot: true }, '', location.href);
  }

  const ensureAdminActivatedGuard = () => {
    if (adminGuardActivated) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return;
    }
    adminGuardActivated = true;
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(evtName => {
      window.removeEventListener(evtName, ensureAdminActivatedGuard, { capture: true });
    });
    if (history.state && history.state.__hdoneAdminRoot) {
      history.pushState({ __hdoneAdminGuard: true, tab: currentAdminTab }, '', location.href);
    }
  };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(evtName => {
    window.addEventListener(evtName, ensureAdminActivatedGuard, { capture: true, passive: true });
  });
  ensureAdminActivatedGuard();

  if (adminCancelExitBtn && adminExitConfirmModal) {
    adminCancelExitBtn.addEventListener('click', () => {
      adminExitConfirmModal.style.display = 'none';
      history.pushState({ __hdoneAdminGuard: true, tab: currentAdminTab }, '', location.href);
    });
    adminExitConfirmModal.addEventListener('click', (e) => {
      if (e.target === adminExitConfirmModal) {
        adminExitConfirmModal.style.display = 'none';
        history.pushState({ __hdoneAdminGuard: true, tab: currentAdminTab }, '', location.href);
      }
    });
  }

  if (adminConfirmExitBtn && adminExitConfirmModal) {
    adminConfirmExitBtn.addEventListener('click', () => {
      adminConfirmedExit = true;
      adminExitConfirmModal.style.display = 'none';
      history.back();
      setTimeout(() => { window.close(); }, 180);
    });
  }

  const closeMobileSidebar = ({ fromPopstate = false } = {}) => {
    const wasOpen = sidebarNode.classList.contains('open');
    sidebarNode.classList.remove('open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('active');
    if (wasOpen && !fromPopstate && history.state && history.state.__hdoneAdminSidebar) {
      scheduleAdminBack();
    }
  };

  if (mobileNavToggle && sidebarOverlay) {
    const toggleMobileSidebar = () => {
      const isOpen = sidebarNode.classList.toggle('open');
      sidebarOverlay.classList.toggle('active');
      if (isOpen) {
        pushOrReplaceAdminState({ __hdoneAdminSidebar: true });
      } else if (history.state && history.state.__hdoneAdminSidebar) {
        scheduleAdminBack();
      }
    };

    mobileNavToggle.addEventListener('click', toggleMobileSidebar);
    sidebarOverlay.addEventListener('click', () => closeMobileSidebar());

    // Also close drawer when clicking a menu item
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
      item.addEventListener('click', () => closeMobileSidebar());
    });
  }

  window.addEventListener('popstate', (e) => {
    if (adminConfirmedExit) return;

    if (adminIgnorePopstate > 0) {
      adminIgnorePopstate -= 1;
      return;
    }

    if (adminExitConfirmModal && adminExitConfirmModal.style.display === 'flex') {
      adminExitConfirmModal.style.display = 'none';
      adminConfirmedExit = true;
      history.back();
      return;
    }

    if (sidebarNode && sidebarNode.classList.contains('open')) {
      closeMobileSidebar({ fromPopstate: true });
      return;
    }

    const state = e.state;
    if (state && state.__hdoneAdminTab) {
      switchTab(state.__hdoneAdminTab, { pushHistory: false });
      return;
    }

    if (state && state.__hdoneAdminGuard) {
      if (sidebarNode && sidebarNode.style.display !== 'none') {
        switchTab(state.tab || 'list', { pushHistory: false });
      }
      return;
    }

    if (adminExitConfirmModal) {
      adminExitConfirmModal.style.display = 'flex';
    }
  });


  async function showDashboard() {
    loginWrapper.style.opacity = '0';
    setTimeout(() => {
      loginWrapper.style.display = 'none';
    }, 300);
    
    sidebarNode.style.display = 'flex';
    mainConsoleNode.style.display = 'flex';
    await switchTab('list', { pushHistory: false });
  }

  function hideDashboard() {
    loginWrapper.style.display = 'flex';
    setTimeout(() => {
      loginWrapper.style.opacity = '1';
    }, 10);
    
    sidebarNode.style.display = 'none';
    mainConsoleNode.style.display = 'none';
    loginForm.reset();
  }

  // Tabs handling
  async function switchTab(tab, { pushHistory = true } = {}) {
    if (pushHistory && tab !== currentAdminTab) {
      pushOrReplaceAdminState({ __hdoneAdminTab: tab });
    }
    currentAdminTab = tab;
    menuBtnList.classList.remove('active');
    menuBtnInquiry.classList.remove('active');
    if (menuBtnPopups) menuBtnPopups.classList.remove('active');
    menuBtnPassword.classList.remove('active');
    
    panelList.classList.remove('active');
    panelInquiry.classList.remove('active');
    if (panelPopups) panelPopups.classList.remove('active');
    panelPassword.classList.remove('active');
    
    if (tab === 'list') {
      menuBtnList.classList.add('active');
      panelList.classList.add('active');
      breadcrumbCurrent.textContent = '상담신청 내역 관리';
      await fetchConsultations();
      renderRequests();
    } else if (tab === 'inquiry') {
      menuBtnInquiry.classList.add('active');
      panelInquiry.classList.add('active');
      breadcrumbCurrent.textContent = '1:1 문의 내역 관리';
      await fetchInquiries();
      renderInquiries();
    } else if (tab === 'popups' && menuBtnPopups && panelPopups) {
      menuBtnPopups.classList.add('active');
      panelPopups.classList.add('active');
      breadcrumbCurrent.textContent = '팝업 관리';
      await fetchPopups();
      renderPopups();
    } else {
      menuBtnPassword.classList.add('active');
      panelPassword.classList.add('active');
      breadcrumbCurrent.textContent = '관리자 계정 설정';
      pwdChangeForm.reset();
      const pwdChangeMsg = document.getElementById('pwdChangeMsg');
      if (pwdChangeMsg) pwdChangeMsg.style.display = 'none';
      const adminUsernameInput = document.getElementById('adminUsername');
      if (!currentAdminUser) {
        await fetchCurrentAdminUser();
      }
      if (adminUsernameInput && currentAdminUser) {
        adminUsernameInput.value = currentAdminUser.email || '';
      }
    }
  }

  menuBtnList.addEventListener('click', () => switchTab('list'));
  menuBtnInquiry.addEventListener('click', () => switchTab('inquiry'));
  if (menuBtnPopups) menuBtnPopups.addEventListener('click', () => switchTab('popups'));
  menuBtnPassword.addEventListener('click', () => switchTab('password'));

  // Render requests lists
  function renderRequests() {
    const list = activeConsultations;
    
    // Calculate and update KPIs
    kpiTotal.textContent = list.length;
    const pendingCount = list.filter(r => !r.status || r.status === '대기중' || r.status === 'pending').length;
    const joinedCount = list.filter(r => r.status === '가입완료').length;
    kpiPending.textContent = pendingCount;
    kpiJoined.textContent = joinedCount;

    // Apply filters
    const q = searchInput.value.toLowerCase().trim();
    const benefitVal = filterBenefit.value;
    const statusVal = filterStatus.value;

    const filtered = list.filter(item => {
      // Query Match (Name or Phone)
      const nameMatch = item.userName && item.userName.toLowerCase().includes(q);
      const phoneMatch = item.userPhone && item.userPhone.includes(q);
      const queryMatches = q === '' || nameMatch || phoneMatch;

      // Benefit Match
      let benefitMatches = true;
      if (benefitVal !== 'all') {
        benefitMatches = item.interestBenefit && item.interestBenefit.includes(benefitVal);
      }

      // Status Match
      let statusMatches = true;
      if (statusVal !== 'all') {
        let currentItemStatus = item.status || '대기중';
        if (currentItemStatus === 'pending') currentItemStatus = '대기중';
        if (currentItemStatus === 'completed') currentItemStatus = '가입완료';
        statusMatches = currentItemStatus === statusVal;
      }

      return queryMatches && benefitMatches && statusMatches;
    });

    tableBody.innerHTML = '';

    if (filtered.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
              <p class="empty-state-title">검색 및 조건에 일치하는 내역이 없습니다.</p>
              <p class="empty-state-desc">검색어나 선택한 필터 설정을 확인해보세요.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    // Status Colors Helper
    const getStatusColor = (status) => {
      switch(status) {
        case '상담진행중': return { bg: '#DBEAFE', fg: '#2563EB', border: '#BFDBFE' };
        case '가입완료': return { bg: '#D1FAE5', fg: '#059669', border: '#A7F3D0' };
        case '부재': return { bg: '#F3F4F6', fg: '#4B5563', border: '#E5E7EB' };
        case '예약콜': return { bg: '#F3E8FF', fg: '#7C3AED', border: '#E9D5FF' };
        case '접수취소': return { bg: '#FEE2E2', fg: '#DC2626', border: '#FECACA' };
        case '가입취소': return { bg: '#E2E8F0', fg: '#475569', border: '#CBD5E1' };
        case '대기중':
        case 'pending':
        default:
          return { bg: '#FEF3C7', fg: '#D97706', border: '#FDE68A' };
      }
    };

    // Render rows (reverse order - newest first)
    [...filtered].reverse().forEach(req => {
      const tr = document.createElement('tr');
      const reqTime = req.date ? req.date.split(',')[0] : 'N/A'; // Show short date
      
      let currentStatus = req.status || '대기중';
      if (currentStatus === 'pending') currentStatus = '대기중';
      if (currentStatus === 'completed') currentStatus = '가입완료';
      
      const colors = getStatusColor(currentStatus);

      tr.innerHTML = `
        <td style="color: var(--text-muted); font-size:12.5px;">${escapeHtml(reqTime)}</td>
        <td style="font-weight: 600; color: var(--text-dark);">${escapeHtml(req.userName)}</td>
        <td>${escapeHtml(req.userPhone)}</td>
        <td><span style="color: var(--color-primary-light); font-weight: 500;">${escapeHtml(req.interestBenefit)}</span></td>
        <td>${escapeHtml(req.consultTime)}</td>
        <td>
          <select class="status-select" data-id="${req.id}" style="background-color: ${colors.bg}; color: ${colors.fg}; border: 1px solid ${colors.border};">
            <option value="대기중" ${currentStatus === '대기중' ? 'selected' : ''}>대기중</option>
            <option value="상담진행중" ${currentStatus === '상담진행중' ? 'selected' : ''}>상담진행중</option>
            <option value="가입완료" ${currentStatus === '가입완료' ? 'selected' : ''}>가입완료</option>
            <option value="부재" ${currentStatus === '부재' ? 'selected' : ''}>부재</option>
            <option value="예약콜" ${currentStatus === '예약콜' ? 'selected' : ''}>예약콜</option>
            <option value="접수취소" ${currentStatus === '접수취소' ? 'selected' : ''}>접수취소</option>
            <option value="가입취소" ${currentStatus === '가입취소' ? 'selected' : ''}>가입취소</option>
          </select>
        </td>
        <td>
          <div class="action-btn-group">
            <button class="btn-icon-delete" data-id="${req.id}" title="내역 삭제">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      tableBody.appendChild(tr);
    });

    // Bind status select change listeners
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const id = e.target.getAttribute('data-id');
        const newStatus = e.target.value;
        await updateRequestStatus(id, newStatus);
      });
    });

    // Bind delete events
    document.querySelectorAll('.btn-icon-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const btnEl = e.target.closest('.btn-icon-delete');
        const id = btnEl.getAttribute('data-id');
        if (confirm('이 상담 신청 내역을 삭제하시겠습니까?')) {
          await deleteRequest(id);
        }
      });
    });
  }

  // Update status (server-only)
  async function updateRequestStatus(id, newStatus) {
    if (!IS_CONVEX_CONNECTED) {
      alert('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/updateConsultationStatus`, {
        method: 'PATCH',
        headers: adminAuthHeaders(true),
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        alert('상태 변경에 실패했습니다.');
        return;
      }
    } catch (e) {
      console.error('Error updating status in Convex:', e);
      alert('서버와 통신하지 못했습니다.');
      return;
    }
    await fetchConsultations();
    renderRequests();
  }

  async function deleteRequest(id) {
    if (!IS_CONVEX_CONNECTED) {
      alert('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/deleteConsultation`, {
        method: 'DELETE',
        headers: adminAuthHeaders(true),
        body: JSON.stringify({ id })
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        alert('삭제에 실패했습니다.');
        return;
      }
    } catch (e) {
      console.error('Error deleting from Convex:', e);
      alert('서버와 통신하지 못했습니다.');
      return;
    }
    await fetchConsultations();
    renderRequests();
  }

  // Event listener: Search and Filters
  searchInput.addEventListener('input', renderRequests);
  filterBenefit.addEventListener('change', renderRequests);
  filterStatus.addEventListener('change', renderRequests);

  // Event listener: Clear all entries
  clearAllBtn.addEventListener('click', async () => {
    if (confirm('정말로 전체 상담 신청 내역을 비우시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) {
      if (!IS_CONVEX_CONNECTED) {
        alert('Convex 서버 URL이 설정되지 않았습니다.');
        return;
      }
      try {
        const res = await fetch(`${CONVEX_SITE_URL}/clearAllConsultations`, {
          method: 'DELETE',
          headers: adminAuthHeaders(false)
        });
        if (res.status === 401) {
          await handleAdminAuthFailure();
          return;
        }
        if (!res.ok) {
          alert('전체 삭제에 실패했습니다.');
          return;
        }
      } catch (e) {
        console.error('Error clearing consultations in Convex:', e);
        alert('서버와 통신하지 못했습니다.');
        return;
      }
      await fetchConsultations();
      renderRequests();
    }
  });

  // ==========================================
  // 1:1 Inquiries Handling
  // ==========================================
  function renderInquiries() {
    const list = activeInquiries;
    
    // Calculate and update KPIs
    kpiInquiryTotal.textContent = list.length;
    const pendingCount = list.filter(r => !r.status || r.status === '대기중').length;
    const completedCount = list.filter(r => r.status === '답변완료').length;
    kpiInquiryPending.textContent = pendingCount;
    kpiInquiryCompleted.textContent = completedCount;

    // Apply filters
    const q = inquirySearchInput.value.toLowerCase().trim();
    const statusVal = filterInquiryStatus.value;

    const filtered = list.filter(item => {
      // Query Match (Name or Phone)
      const nameMatch = item.userName && item.userName.toLowerCase().includes(q);
      const phoneMatch = item.userPhone && item.userPhone.includes(q);
      const queryMatches = q === '' || nameMatch || phoneMatch;

      // Status Match
      let statusMatches = true;
      if (statusVal !== 'all') {
        const currentItemStatus = item.status || '대기중';
        statusMatches = currentItemStatus === statusVal;
      }

      return queryMatches && statusMatches;
    });

    inquiryTableBody.innerHTML = '';

    if (filtered.length === 0) {
      inquiryTableBody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
              <p class="empty-state-title">검색 및 조건에 일치하는 문의 내역이 없습니다.</p>
              <p class="empty-state-desc">검색어나 선택한 필터 설정을 확인해보세요.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    // Status Colors Helper for Inquiries
    const getInquiryStatusColor = (status) => {
      switch(status) {
        case '처리중': return { bg: '#DBEAFE', fg: '#2563EB', border: '#BFDBFE' };
        case '답변완료': return { bg: '#D1FAE5', fg: '#059669', border: '#A7F3D0' };
        case '접수취소': return { bg: '#FEE2E2', fg: '#DC2626', border: '#FECACA' };
        case '대기중':
        default:
          return { bg: '#FEF3C7', fg: '#D97706', border: '#FDE68A' };
      }
    };

    // Render rows (reverse order - newest first)
    [...filtered].reverse().forEach(req => {
      const tr = document.createElement('tr');
      const reqTime = req.date ? req.date.split(',')[0] : 'N/A';
      const currentStatus = req.status || '대기중';
      const colors = getInquiryStatusColor(currentStatus);

      tr.innerHTML = `
        <td style="color: var(--text-muted); font-size:12.5px;">${escapeHtml(reqTime)}</td>
        <td style="font-weight: 600; color: var(--text-dark);">${escapeHtml(req.userName)}</td>
        <td>${escapeHtml(req.userPhone)}</td>
        <td style="text-align: left; max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(req.message)}">
          ${escapeHtml(req.message)}
        </td>
        <td>
          <select class="inquiry-status-select" data-id="${req.id}" style="background-color: ${colors.bg}; color: ${colors.fg}; border: 1px solid ${colors.border}; padding: 6px 10px; font-size: 11.5px; font-weight: 700; cursor: pointer; outline: none; font-family: inherit; width: 110px;">
            <option value="대기중" ${currentStatus === '대기중' ? 'selected' : ''}>대기중</option>
            <option value="처리중" ${currentStatus === '처리중' ? 'selected' : ''}>처리중</option>
            <option value="답변완료" ${currentStatus === '답변완료' ? 'selected' : ''}>답변완료</option>
            <option value="접수취소" ${currentStatus === '접수취소' ? 'selected' : ''}>접수취소</option>
          </select>
        </td>
        <td>
          <div class="action-btn-group">
            <button class="btn-icon-delete-inquiry" data-id="${req.id}" title="내역 삭제" style="background: none; border: none; color: #EF4444; cursor: pointer; padding: 6px; display: inline-flex; align-items: center; justify-content: center; transition: background-color 0.2s;">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </td>
      `;
      inquiryTableBody.appendChild(tr);
    });

    // Bind status select change listeners
    document.querySelectorAll('.inquiry-status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const id = e.target.getAttribute('data-id');
        const newStatus = e.target.value;
        await updateInquiryStatus(id, newStatus);
      });
    });

    // Bind delete events
    document.querySelectorAll('.btn-icon-delete-inquiry').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const btnEl = e.target.closest('.btn-icon-delete-inquiry');
        const id = btnEl.getAttribute('data-id');
        if (confirm('이 1:1 문의 내역을 삭제하시겠습니까?')) {
          await deleteInquiry(id);
        }
      });
    });
  }

  async function updateInquiryStatus(id, newStatus) {
    if (!IS_CONVEX_CONNECTED) {
      alert('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/updateInquiryStatus`, {
        method: 'PATCH',
        headers: adminAuthHeaders(true),
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        alert('상태 변경에 실패했습니다.');
        return;
      }
    } catch (e) {
      console.error('Error updating status in Convex:', e);
      alert('서버와 통신하지 못했습니다.');
      return;
    }
    await fetchInquiries();
    renderInquiries();
  }

  async function deleteInquiry(id) {
    if (!IS_CONVEX_CONNECTED) {
      alert('Convex 서버 URL이 설정되지 않았습니다.');
      return;
    }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/deleteInquiry`, {
        method: 'DELETE',
        headers: adminAuthHeaders(true),
        body: JSON.stringify({ id })
      });
      if (res.status === 401) {
        await handleAdminAuthFailure();
        return;
      }
      if (!res.ok) {
        alert('삭제에 실패했습니다.');
        return;
      }
    } catch (e) {
      console.error('Error deleting from Convex:', e);
      alert('서버와 통신하지 못했습니다.');
      return;
    }
    await fetchInquiries();
    renderInquiries();
  }

  // Event listener: Inquiry Search and Filters
  inquirySearchInput.addEventListener('input', renderInquiries);
  filterInquiryStatus.addEventListener('change', renderInquiries);

  // Event listener: Clear all inquiries
  clearAllInquiriesBtn.addEventListener('click', async () => {
    if (confirm('정말로 전체 1:1 문의 내역을 비우시겠습니까?\n이 작업은 되돌릴 수 없습니다.')) {
      if (!IS_CONVEX_CONNECTED) {
        alert('Convex 서버 URL이 설정되지 않았습니다.');
        return;
      }
      try {
        const res = await fetch(`${CONVEX_SITE_URL}/clearAllInquiries`, {
          method: 'DELETE',
          headers: adminAuthHeaders(false)
        });
        if (res.status === 401) {
          await handleAdminAuthFailure();
          return;
        }
        if (!res.ok) {
          alert('전체 삭제에 실패했습니다.');
          return;
        }
      } catch (e) {
        console.error('Error clearing inquiries in Convex:', e);
        alert('서버와 통신하지 못했습니다.');
        return;
      }
      await fetchInquiries();
      renderInquiries();
    }
  });

  // ==========================================
  // Popup Management (Convex server-only + Storage)
  // ==========================================
  let activePopups = [];
  let pendingImageStorageId = undefined; // undefined = unchanged, null = cleared, string = new storageId
  let pendingLocalPreviewUrl = '';

  const popupForm = document.getElementById('popupForm');
  const popupFormTitle = document.getElementById('popupFormTitle');
  const popupEditId = document.getElementById('popupEditId');
  const popupImageFile = document.getElementById('popupImageFile');
  const popupImageUrl = document.getElementById('popupImageUrl');
  const popupUploadStatus = document.getElementById('popupUploadStatus');
  const popupClearImageBtn = document.getElementById('popupClearImageBtn');
  const popupOverlayOpacity = document.getElementById('popupOverlayOpacity');
  const popupOverlayVal = document.getElementById('popupOverlayVal');
  const popupTitleInput = document.getElementById('popupTitleInput');
  const popupBodyInput = document.getElementById('popupBodyInput');
  const popupLinkUrl = document.getElementById('popupLinkUrl');
  const popupLinkLabel = document.getElementById('popupLinkLabel');
  const popupDismissOption = document.getElementById('popupDismissOption');
  const popupSortOrder = document.getElementById('popupSortOrder');
  const popupIsActive = document.getElementById('popupIsActive');
  const popupSubmitBtn = document.getElementById('popupSubmitBtn');
  const popupCancelEditBtn = document.getElementById('popupCancelEditBtn');
  const popupCardsList = document.getElementById('popupCardsList');
  const popupEmptyList = document.getElementById('popupEmptyList');
  const popupCountBadge = document.getElementById('popupCountBadge');

  const dismissLabelText = (opt) =>
    opt === 'week' ? '일주일 동안 보지 않기' : opt === 'none' ? '' : '오늘 하루 보지 않기';

  function updatePopupPreview() {
    if (!popupOverlayOpacity) return;
    const opacity = Number(popupOverlayOpacity.value || 0);
    if (popupOverlayVal) popupOverlayVal.textContent = `${opacity}%`;
    const imgSrc = pendingLocalPreviewUrl || (popupImageUrl ? popupImageUrl.value.trim() : '');
    const titleVal = popupTitleInput ? popupTitleInput.value.trim() : '';
    const bodyVal = popupBodyInput ? popupBodyInput.value.trim() : '';
    const linkVal = popupLinkUrl ? popupLinkUrl.value.trim() : '';
    const linkLbl = (popupLinkLabel && popupLinkLabel.value.trim()) || (linkVal ? '자세히 보기' : '');

    const imgEl = document.getElementById('popupPreviewImg');
    const emptyEl = document.getElementById('popupPreviewEmpty');
    const scrimEl = document.getElementById('popupPreviewScrim');
    const copyEl = document.getElementById('popupPreviewCopy');
    const titleEl = document.getElementById('popupPreviewTitle');
    const bodyEl = document.getElementById('popupPreviewBody');
    const ctaEl = document.getElementById('popupPreviewCta');
    const dismissEl = document.getElementById('popupPreviewDismissLabel');

    if (imgEl && emptyEl) {
      if (imgSrc) {
        imgEl.src = imgSrc;
        imgEl.style.display = 'block';
        emptyEl.style.display = 'none';
      } else {
        imgEl.style.display = 'none';
        emptyEl.style.display = 'flex';
      }
    }
    if (popupClearImageBtn) {
      popupClearImageBtn.style.display = imgSrc ? 'inline-block' : 'none';
    }
    if (scrimEl) {
      scrimEl.style.background = `rgba(12, 9, 7, ${(opacity / 100).toFixed(2)})`;
    }
    const hasCopy = Boolean(titleVal || bodyVal || linkLbl);
    if (copyEl) copyEl.style.display = hasCopy ? 'block' : 'none';
    if (titleEl) { titleEl.textContent = titleVal; titleEl.style.display = titleVal ? 'block' : 'none'; }
    if (bodyEl) { bodyEl.textContent = bodyVal; bodyEl.style.display = bodyVal ? 'block' : 'none'; }
    if (ctaEl) { ctaEl.textContent = linkLbl; ctaEl.style.display = linkLbl ? 'inline-block' : 'none'; }
    if (dismissEl && popupDismissOption) {
      dismissEl.textContent = dismissLabelText(popupDismissOption.value) || '다시 안 열기 미사용';
    }
  }

  function resetPopupForm() {
    if (!popupForm) return;
    popupForm.reset();
    popupEditId.value = '';
    pendingImageStorageId = undefined;
    pendingLocalPreviewUrl = '';
    if (popupOverlayOpacity) popupOverlayOpacity.value = '35';
    if (popupIsActive) popupIsActive.checked = true;
    if (popupFormTitle) popupFormTitle.textContent = '새 팝업 등록';
    if (popupSubmitBtn) popupSubmitBtn.textContent = '팝업 등록';
    if (popupCancelEditBtn) popupCancelEditBtn.style.display = 'none';
    if (popupUploadStatus) popupUploadStatus.textContent = '이미지를 선택하거나 아래 URL을 입력하세요.';
    updatePopupPreview();
  }

  async function fetchPopups() {
    if (!IS_CONVEX_CONNECTED) { activePopups = []; return; }
    try {
      const res = await fetch(`${CONVEX_SITE_URL}/getPopups`, { headers: adminAuthHeaders(false) });
      if (res.status === 401) { await handleAdminAuthFailure(); return; }
      if (!res.ok) { activePopups = []; return; }
      const data = await res.json();
      activePopups = (data && Array.isArray(data.popups)) ? data.popups : [];
    } catch (e) {
      console.error('Error fetching popups:', e);
      activePopups = [];
    }
  }

  function renderPopups() {
    if (!popupCardsList || !popupEmptyList) return;
    if (popupCountBadge) popupCountBadge.textContent = `(${activePopups.length}개)`;
    if (!activePopups.length) {
      popupCardsList.innerHTML = '';
      popupEmptyList.style.display = 'block';
      return;
    }
    popupEmptyList.style.display = 'none';
    popupCardsList.innerHTML = activePopups.map((p) => {
      const alpha = ((p.overlayOpacity ?? 35) / 100).toFixed(2);
      const dismissTxt = p.dismissOption === 'week' ? '일주일' : p.dismissOption === 'none' ? '없음' : '하루';
      const safeImg = p.resolvedImageUrl ? escapeHtml(p.resolvedImageUrl) : '';
      return `
        <div class="popup-admin-item" data-id="${escapeHtml(p._id)}">
          <div class="popup-admin-thumb">
            ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(p.title || '팝업 이미지')}">` : ''}
            <div class="popup-admin-thumb-scrim" style="background:rgba(12,9,7,${alpha});"></div>
            <span class="popup-admin-thumb-badge${p.isActive ? '' : ' off'}">${p.isActive ? '노출 중' : '비활성'}</span>
            ${p.title ? `<span class="popup-admin-thumb-text">${escapeHtml(p.title)}</span>` : ''}
          </div>
          <div class="popup-admin-meta">
            <span>순서: <strong>${p.sortOrder}</strong> · 음영: <strong>${p.overlayOpacity}%</strong></span>
            <span>다시 안 열기: <strong>${dismissTxt}</strong> · 텍스트: <strong>${(p.title || p.body) ? '있음' : '없음'}</strong></span>
          </div>
          <div class="popup-admin-actions">
            <button type="button" data-popup-act="toggle">${p.isActive ? '끄기' : '켜기'}</button>
            <button type="button" data-popup-act="edit">수정</button>
            <button type="button" data-popup-act="delete">삭제</button>
          </div>
        </div>
      `;
    }).join('');
  }

  if (popupForm) {
    [popupOverlayOpacity, popupImageUrl, popupTitleInput, popupBodyInput, popupLinkUrl, popupLinkLabel, popupDismissOption].forEach(el => {
      if (el) el.addEventListener('input', updatePopupPreview);
      if (el) el.addEventListener('change', updatePopupPreview);
    });

    if (popupImageFile) {
      popupImageFile.addEventListener('change', async () => {
        const file = popupImageFile.files && popupImageFile.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          alert('이미지 파일만 업로드할 수 있습니다.');
          popupImageFile.value = '';
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          alert('이미지 크기는 10MB 이하만 가능합니다.');
          popupImageFile.value = '';
          return;
        }
        popupUploadStatus.textContent = '이미지 업로드 중...';
        if (popupSubmitBtn) popupSubmitBtn.disabled = true;
        try {
          const urlRes = await fetch(`${CONVEX_SITE_URL}/generatePopupUploadUrl`, {
            method: 'POST',
            headers: adminAuthHeaders(true),
            body: '{}'
          });
          if (urlRes.status === 401) { await handleAdminAuthFailure(); return; }
          const urlData = await urlRes.json();
          if (!urlRes.ok || !urlData.uploadUrl) throw new Error('업로드 URL 발급 실패');

          const uploadRes = await fetch(urlData.uploadUrl, {
            method: 'POST',
            headers: { 'Content-Type': file.type },
            body: file
          });
          const uploaded = await uploadRes.json();
          if (!uploadRes.ok || !uploaded.storageId) throw new Error('이미지 저장 실패');
          pendingImageStorageId = uploaded.storageId;
          pendingLocalPreviewUrl = URL.createObjectURL(file);
          popupUploadStatus.textContent = `업로드 완료: ${file.name}`;
          updatePopupPreview();
        } catch (err) {
          console.error(err);
          popupUploadStatus.textContent = '이미지 업로드에 실패했습니다.';
          alert('이미지 업로드에 실패했습니다. 다시 시도해 주세요.');
        } finally {
          if (popupSubmitBtn) popupSubmitBtn.disabled = false;
        }
      });
    }

    if (popupClearImageBtn) {
      popupClearImageBtn.addEventListener('click', () => {
        pendingImageStorageId = null;
        pendingLocalPreviewUrl = '';
        if (popupImageFile) popupImageFile.value = '';
        if (popupImageUrl) popupImageUrl.value = '';
        if (popupUploadStatus) popupUploadStatus.textContent = '이미지가 제거되었습니다.';
        updatePopupPreview();
      });
    }

    if (popupCancelEditBtn) {
      popupCancelEditBtn.addEventListener('click', resetPopupForm);
    }

    popupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!IS_CONVEX_CONNECTED) { alert('Convex 서버 URL이 설정되지 않았습니다.'); return; }
      const editId = popupEditId.value.trim();
      const payload = {
        title: popupTitleInput.value.trim(),
        body: popupBodyInput.value.trim(),
        imageUrl: popupImageUrl.value.trim(),
        linkUrl: popupLinkUrl.value.trim(),
        linkLabel: popupLinkLabel.value.trim(),
        overlayOpacity: Number(popupOverlayOpacity.value || 35),
        dismissOption: popupDismissOption.value,
        sortOrder: Number(popupSortOrder.value || 0),
        isActive: Boolean(popupIsActive.checked),
      };
      if (pendingImageStorageId !== undefined) {
        payload.imageStorageId = pendingImageStorageId;
      }
      if (!editId && !payload.imageStorageId && !payload.imageUrl && !payload.title && !payload.body) {
        alert('이미지 또는 텍스트 중 하나 이상 입력해 주세요.');
        return;
      }
      if (popupSubmitBtn) popupSubmitBtn.disabled = true;
      try {
        const res = await fetch(`${CONVEX_SITE_URL}/${editId ? 'updatePopup' : 'createPopup'}`, {
          method: editId ? 'PATCH' : 'POST',
          headers: adminAuthHeaders(true),
          body: JSON.stringify(editId ? { id: editId, ...payload } : payload)
        });
        if (res.status === 401) { await handleAdminAuthFailure(); return; }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          alert(data.message || '팝업 저장에 실패했습니다.');
          return;
        }
        resetPopupForm();
        await fetchPopups();
        renderPopups();
      } catch (err) {
        console.error(err);
        alert('서버와 통신하지 못했습니다.');
      } finally {
        if (popupSubmitBtn) popupSubmitBtn.disabled = false;
      }
    });

    if (popupCardsList) {
      popupCardsList.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-popup-act]');
        if (!btn) return;
        const itemEl = btn.closest('.popup-admin-item');
        if (!itemEl) return;
        const id = itemEl.dataset.id;
        const popup = activePopups.find(p => p._id === id);
        if (!popup) return;
        const act = btn.dataset.popupAct;

        if (act === 'edit') {
          popupEditId.value = popup._id;
          popupTitleInput.value = popup.title || '';
          popupBodyInput.value = popup.body || '';
          popupImageUrl.value = popup.imageUrl || '';
          popupLinkUrl.value = popup.linkUrl || '';
          popupLinkLabel.value = popup.linkLabel || '';
          popupOverlayOpacity.value = String(popup.overlayOpacity ?? 35);
          popupDismissOption.value = popup.dismissOption || 'day';
          popupSortOrder.value = String(popup.sortOrder ?? 0);
          popupIsActive.checked = Boolean(popup.isActive);
          pendingImageStorageId = undefined;
          pendingLocalPreviewUrl = popup.resolvedImageUrl || '';
          popupFormTitle.textContent = '팝업 수정';
          popupSubmitBtn.textContent = '수정 저장';
          popupCancelEditBtn.style.display = 'inline-block';
          popupUploadStatus.textContent = popup.imageStorageId ? '현재 업로드된 이미지가 적용되어 있습니다.' : '새 이미지를 업로드하거나 URL을 수정하세요.';
          updatePopupPreview();
          popupForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (act === 'toggle') {
          const res = await fetch(`${CONVEX_SITE_URL}/updatePopup`, {
            method: 'PATCH',
            headers: adminAuthHeaders(true),
            body: JSON.stringify({ id, isActive: !popup.isActive })
          });
          if (res.status === 401) { await handleAdminAuthFailure(); return; }
          await fetchPopups();
          renderPopups();
        } else if (act === 'delete') {
          if (!confirm('이 팝업을 삭제하시겠습니까?')) return;
          const res = await fetch(`${CONVEX_SITE_URL}/deletePopup`, {
            method: 'DELETE',
            headers: adminAuthHeaders(true),
            body: JSON.stringify({ id })
          });
          if (res.status === 401) { await handleAdminAuthFailure(); return; }
          if (popupEditId.value === id) resetPopupForm();
          await fetchPopups();
          renderPopups();
        }
      });
    }

    updatePopupPreview();
  }

  // Change Admin ID / Password Form (persisted server-side in Convex)
  if (pwdChangeForm) {
    pwdChangeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const adminUsernameInput = document.getElementById('adminUsername');
      const currPwdInput = document.getElementById('currPwd');
      const newPwdInput = document.getElementById('newPwd');
      const confirmPwdInput = document.getElementById('confirmPwd');
      const msgEl = document.getElementById('pwdChangeMsg');
      const submitBtn = document.getElementById('pwdChangeSubmitBtn');

      const showMsg = (msg, ok = false) => {
        if (!msgEl) {
          alert(msg);
          return;
        }
        msgEl.textContent = msg;
        msgEl.style.display = 'block';
        msgEl.style.background = ok ? 'rgba(16,185,129,0.12)' : 'rgba(220,38,38,0.10)';
        msgEl.style.border = ok ? '1px solid rgba(16,185,129,0.4)' : '1px solid rgba(220,38,38,0.35)';
        msgEl.style.color = ok ? '#065f46' : '#991b1b';
      };

      const newUsername = adminUsernameInput ? adminUsernameInput.value.trim().toLowerCase() : '';
      const currentPassword = currPwdInput ? currPwdInput.value : '';
      const newPassword = newPwdInput ? newPwdInput.value : '';
      const confirmPassword = confirmPwdInput ? confirmPwdInput.value : '';

      if (!newUsername || newUsername.length < 3 || /\s/.test(newUsername)) {
        showMsg('관리자 아이디는 공백 없이 3자 이상으로 입력해 주세요.');
        if (adminUsernameInput) adminUsernameInput.focus();
        return;
      }
      if (!currentPassword) {
        showMsg('현재 비밀번호를 입력해 주세요.');
        if (currPwdInput) currPwdInput.focus();
        return;
      }
      if (newPassword || confirmPassword) {
        if (newPassword.length < 4) {
          showMsg('새 비밀번호는 4자 이상으로 입력해 주세요.');
          if (newPwdInput) newPwdInput.focus();
          return;
        }
        if (newPassword !== confirmPassword) {
          showMsg('새 비밀번호와 새 비밀번호 확인이 일치하지 않습니다.');
          if (confirmPwdInput) confirmPwdInput.focus();
          return;
        }
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '업데이트 중...';
      }
      try {
        const res = await fetch(`${CONVEX_SITE_URL}/updateAdminAccount`, {
          method: 'PATCH',
          headers: adminAuthHeaders(true),
          body: JSON.stringify({
            currentPassword,
            newUsername,
            newPassword: newPassword || undefined
          })
        });
        if (res.status === 401) {
          const errData = await res.json().catch(() => ({}));
          if (errData.unauthorized) {
            await handleAdminAuthFailure();
            return;
          }
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          showMsg(data.message || '관리자 계정 정보 변경에 실패했습니다.');
          return;
        }
        if (data.user) {
          currentAdminUser = data.user;
        }
        pwdChangeForm.reset();
        if (adminUsernameInput && currentAdminUser) {
          adminUsernameInput.value = currentAdminUser.email || newUsername;
        }
        showMsg(data.message || '관리자 계정 정보가 변경되었습니다.', true);
      } catch (err) {
        console.error('Admin account update error:', err);
        showMsg('서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '계정 정보 업데이트';
        }
      }
    });
  }

  function escapeHtml(text) {
    if (!text) return '';
    return text.toString()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdmin);
} else {
  initAdmin();
}
