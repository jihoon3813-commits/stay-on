// Stay On Lounge centered 3:4 popup viewer (server-backed via Convex).
// Outside click does NOT close; Escape key and Close button close cleanly.
(() => {
  if (typeof document === 'undefined' || typeof convexApi === 'undefined' || !convexApi.isConnected) {
    return;
  }

  const DISMISS_PREFIX = 'stayon_popup_hide_';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const WEEK_MS = 7 * DAY_MS;
  const esc = convexApi.esc;

  const isDismissed = (id) => {
    try {
      const until = Number(localStorage.getItem(DISMISS_PREFIX + id) || 0);
      return Number.isFinite(until) && until > Date.now();
    } catch {
      return false;
    }
  };

  const setDismissed = (id, option) => {
    if (option === 'none') return;
    const duration = option === 'week' ? WEEK_MS : DAY_MS;
    try {
      localStorage.setItem(DISMISS_PREFIX + id, String(Date.now() + duration));
    } catch {}
  };

  const safeHref = (url) => {
    if (!url) return '';
    const trimmed = String(url).trim();
    if (/^(https?:\/\/|#|\/|\.\/)/.test(trimmed)) return trimmed;
    return '';
  };

  let visiblePopups = [];
  let currentIndex = 0;
  let overlayEl = null;

  const closePopup = () => {
    if (!overlayEl) return;
    overlayEl.remove();
    overlayEl = null;
    document.body.classList.remove('sl-popup-open');
    document.removeEventListener('keydown', onKeyDown);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && overlayEl) {
      e.preventDefault();
      closePopup();
    } else if (visiblePopups.length > 1 && overlayEl) {
      if (e.key === 'ArrowLeft') {
        currentIndex = (currentIndex - 1 + visiblePopups.length) % visiblePopups.length;
        renderCard();
      } else if (e.key === 'ArrowRight') {
        currentIndex = (currentIndex + 1) % visiblePopups.length;
        renderCard();
      }
    }
  };

  const dismissCurrent = () => {
    const popup = visiblePopups[currentIndex];
    if (!popup) return closePopup();
    setDismissed(popup._id, popup.dismissOption);
    visiblePopups.splice(currentIndex, 1);
    if (!visiblePopups.length) {
      closePopup();
      return;
    }
    if (currentIndex >= visiblePopups.length) currentIndex = 0;
    renderCard();
  };

  const renderCard = () => {
    if (!overlayEl || !visiblePopups.length) return;
    const p = visiblePopups[currentIndex];
    const alpha = Math.max(0, Math.min(85, Number(p.overlayOpacity ?? 35))) / 100;
    const href = safeHref(p.linkUrl);
    const hasLink = Boolean(href);
    const isExt = /^https?:\/\//.test(href);
    const ctaText = (p.linkLabel || (hasLink ? '자세히 보기' : '')).trim();
    const hasCopy = Boolean(p.title || p.body || ctaText);
    const dismissText =
      p.dismissOption === 'week'
        ? '일주일 동안 보지 않기'
        : p.dismissOption === 'none'
          ? ''
          : '오늘 하루 보지 않기';

    const mediaHtml = p.resolvedImageUrl
      ? `<img class="sl-popup-img" src="${esc(p.resolvedImageUrl)}" alt="${esc(p.title || '공지 안내')}">`
      : '';
    const scrimHtml = `<div class="sl-popup-scrim" style="background:rgba(12,9,7,${alpha.toFixed(2)});"></div>`;
    const copyHtml = hasCopy
      ? `<div class="sl-popup-copy">
          ${p.title ? `<h2>${esc(p.title)}</h2>` : ''}
          ${p.body ? `<p>${esc(p.body)}</p>` : ''}
          ${ctaText && hasLink ? `<a class="sl-popup-cta" href="${esc(href)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(ctaText)}</a>` : ''}
        </div>`
      : '';

    const navHtml =
      visiblePopups.length > 1
        ? `<button type="button" class="sl-popup-nav prev" data-popup-nav="-1" aria-label="이전 팝업">&#8249;</button>
           <button type="button" class="sl-popup-nav next" data-popup-nav="1" aria-label="다음 팝업">&#8250;</button>
           <div class="sl-popup-dots">${visiblePopups
             .map((_, i) => `<button type="button" class="sl-popup-dot${i === currentIndex ? ' active' : ''}" data-popup-idx="${i}" aria-label="${i + 1}번 팝업"></button>`)
             .join('')}</div>`
        : '';

    overlayEl.innerHTML = `
      <div class="sl-popup-shell" role="dialog" aria-modal="true" aria-label="${esc(p.title || '안내 팝업')}">
        <div class="sl-popup-stage${hasLink && !hasCopy ? ' is-clickable' : ''}"${hasLink && !hasCopy ? ` data-popup-link="${esc(href)}" data-popup-ext="${isExt ? '1' : '0'}"` : ''}>
          ${mediaHtml}
          ${scrimHtml}
          <button type="button" class="sl-popup-x" data-popup-close aria-label="팝업 닫기">&times;</button>
          ${navHtml}
          ${copyHtml}
        </div>
        <div class="sl-popup-foot">
          ${dismissText ? `<button type="button" class="sl-popup-dismiss" data-popup-dismiss>${dismissText}</button>` : '<span></span>'}
          <div class="sl-popup-foot-right">
            ${visiblePopups.length > 1 ? `<span class="sl-popup-count">${currentIndex + 1} / ${visiblePopups.length}</span>` : ''}
            <button type="button" class="sl-popup-close" data-popup-close>닫기</button>
          </div>
        </div>
      </div>
    `;
  };

  const openPopups = (items) => {
    visiblePopups = items.filter((p) => !isDismissed(p._id));
    if (!visiblePopups.length) return;
    if (['#my', '#card'].includes(location.hash)) return;
    const dlg = document.getElementById('dialog');
    if (dlg && dlg.open) return;

    currentIndex = 0;
    overlayEl = document.createElement('div');
    overlayEl.className = 'sl-popup-backdrop';
    overlayEl.addEventListener('click', (e) => {
      // Intentionally ignore backdrop outside clicks; close only via buttons or Escape.
      const closeBtn = e.target.closest('[data-popup-close]');
      if (closeBtn) { closePopup(); return; }
      const dismissBtn = e.target.closest('[data-popup-dismiss]');
      if (dismissBtn) { dismissCurrent(); return; }
      const navBtn = e.target.closest('[data-popup-nav]');
      if (navBtn) {
        const delta = Number(navBtn.dataset.popupNav);
        currentIndex = (currentIndex + delta + visiblePopups.length) % visiblePopups.length;
        renderCard();
        return;
      }
      const dotBtn = e.target.closest('[data-popup-idx]');
      if (dotBtn) {
        currentIndex = Number(dotBtn.dataset.popupIdx) || 0;
        renderCard();
        return;
      }
      const stageLink = e.target.closest('[data-popup-link]');
      if (stageLink && !e.target.closest('button')) {
        const href = stageLink.dataset.popupLink;
        if (stageLink.dataset.popupExt === '1') {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          closePopup();
          location.href = href;
        }
      } else if (e.target.closest('.sl-popup-cta') && !e.target.closest('.sl-popup-cta[target="_blank"]')) {
        closePopup();
      }
    });

    document.body.appendChild(overlayEl);
    document.body.classList.add('sl-popup-open');
    document.addEventListener('keydown', onKeyDown);
    renderCard();
  };

  const loadPopups = async () => {
    try {
      const res = await fetch(`${convexApi.siteUrl}/getActivePopups`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.success && Array.isArray(data.popups) && data.popups.length) {
        openPopups(data.popups);
      }
    } catch {
      // Silently ignore popup load failures so main site UX is unaffected.
    }
  };

  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', loadPopups);
    } else {
      loadPopups();
    }
  }
})();
