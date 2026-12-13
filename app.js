// Lucky Info (Dak Sewa UI) - Application Controller

(function () {
  const STORAGE_KEYS = {
    theme: 'lucky_info_theme',
    lang: 'lucky_info_lang',
    recentTrack: 'lucky_info_recent_track',
    pincodeCache: 'lucky_info_pincode_cache'
  };

  let currentTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  let currentLang = localStorage.getItem(STORAGE_KEYS.lang) || 'en';
  let promoIdx = 0;
  let activeTeluguCat = 'ALL';
  let activePincodeOffices = [];
  let activePincodeSource = 'live';
  let activePincodeQuery = '';
  let activeBranchFilter = 'ALL';
  let activeScreenId = 'home';
  let trackPortalMode = 'article';
  let trackDecodeView = false;
  let epostCatalogView = false;

  const EPOST_CATALOG = [
    { title: 'Definitive Stamps', desc: 'Everyday postage stamps issued by Department of Posts for regular mail & parcel.', action: 'cat:8', icon: '✉️' },
    { title: 'Commemorative Fullsheet', desc: 'Collectible commemorative postage stamp sheets on Indian heritage & icons.', action: 'cat:4', icon: '🏛️' },
    { title: 'Customized My Stamp', desc: 'Personalized postage stamps featuring your photo or occasion alongside India Post theme.', action: 'cat:6', icon: '🖼️' },
    { title: 'Shri Ram Temple Stamps', desc: 'Special commemorative postage stamps dedicated to Shri Ram Janmbhoomi Temple.', action: 'cat:42', icon: '🪔' },
    { title: 'Miniature Sheets', desc: 'Limited-edition philatelic miniature sheets printed at India Security Press.', action: 'cat:16', icon: '📜' },
    { title: 'Souvenir & Sheetlets', desc: 'Collector souvenir sheets and thematic sheetlets from Philately Division.', action: 'cat:19', icon: '🎴' },
    { title: 'Ganga Jal (Gangotri)', desc: 'Bottled holy Ganga Jal supplied by India Post directly to your doorstep.', action: 'cat:35', icon: '💧' },
    { title: 'National Flag', desc: 'Har Ghar Tiranga / official Indian National Flag supplied via e-Post Office.', action: 'cat:36', icon: '🇮🇳' },
    { title: 'First Day Covers & Packs', desc: 'Official FDCs cancelled on issue day & curated presentation packs.', action: 'cat:37', icon: '✉️' },
    { title: 'Books & Postcards', desc: 'Philately books, Picture Postcards, Maxim Cards & Ancillaries.', action: 'cat:9', icon: '📚' },
    { title: 'e-IPO (Postal Order)', desc: 'Purchase Electronic Indian Postal Order online for RTI & fee payments.', action: 'eipo', icon: '💳' },
    { title: 'Cart & Order History', desc: 'Sign in with mobile/email OTP to manage cart and track postal orders.', action: 'login', icon: '🛒' }
  ];

  function hasAndroidInline() {
    return Boolean(window.AndroidPortal && typeof window.AndroidPortal.dockInline === 'function');
  }

  function getTrackPortalUrl(mode) {
    if (mode === 'moneyorder') return 'https://www.indiapost.gov.in/track-result/moneyorder';
    if (mode === 'complaints') return 'https://www.indiapost.gov.in/track-result/complaints';
    return 'https://www.indiapost.gov.in/';
  }

  function hideInlinePortal() {
    if (window.AndroidPortal && typeof window.AndroidPortal.hideInline === 'function') {
      window.AndroidPortal.hideInline();
    }
  }

  function syncInlinePortal(opts) {
    const o = opts || {};
    const modalOpen = document.getElementById('modalBackdrop').classList.contains('open');
    const isEmbedScreen = activeScreenId === 'track' || activeScreenId === 'epost';
    const appContent = document.querySelector('.app-content');
    appContent.classList.toggle('embed-mode', isEmbedScreen);
    document.getElementById('screen-track').classList.toggle('embed-active', activeScreenId === 'track');
    document.getElementById('screen-epost').classList.toggle('embed-active', activeScreenId === 'epost');

    if (!hasAndroidInline() || modalOpen || !isEmbedScreen) {
      hideInlinePortal();
      return;
    }
    if (activeScreenId === 'track' && trackDecodeView) {
      hideInlinePortal();
      return;
    }
    if (activeScreenId === 'epost' && epostCatalogView) {
      hideInlinePortal();
      return;
    }

    const slotId = activeScreenId === 'track' ? 'trackPortalSlot' : 'epostPortalSlot';
    const slotEl = document.getElementById(slotId);
    const defaultUrl = activeScreenId === 'track'
      ? getTrackPortalUrl(trackPortalMode)
      : 'https://www.epostoffice.gov.in/';
    const targetUrl = o.url || defaultUrl;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const rect = slotEl.getBoundingClientRect();
        if (rect.width < 80 || rect.height < 100) return;
        window.AndroidPortal.dockInline(
          targetUrl,
          rect.left,
          rect.top,
          rect.width,
          rect.height,
          window.innerWidth,
          window.innerHeight,
          o.trackId || '',
          o.jsCommand || '',
          Boolean(o.forceReload)
        );
      });
    });
  }

  function copyText(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch {
      // Clipboard fallback ignored
    }
  }

  function openIndiaPostPortal(url, title, trackId) {
    if (trackId) copyText(trackId);
    if (window.AndroidPortal && typeof window.AndroidPortal.openPortal === 'function') {
      window.AndroidPortal.openPortal(url, title || 'India Post Official Portal', trackId || '');
      return;
    }
    window.open(url, '_blank', 'noopener');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  function getStored(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback.slice();
    } catch {
      return fallback.slice();
    }
  }

  function setStored(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota issues
    }
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEYS.lang, lang);
    const t = window.LUCKY_DATA.i18n[lang] || window.LUCKY_DATA.i18n.en;
    document.getElementById('hdrTitle').textContent = t.brandTitle;
    document.getElementById('hdrSubtitle').textContent = t.brandSubtitle;
    document.getElementById('greetingSub').textContent = t.welcomeSub;
    document.getElementById('navHomeLbl').textContent = t.navHome;
    document.getElementById('navTrackLbl').textContent = t.navTrack;
    document.getElementById('navCalcLbl').textContent = t.navCalc;
    document.getElementById('navCharterLbl').textContent = t.navCharter;
  }

  function openModal(title, html) {
    hideInlinePortal();
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('open');
    syncInlinePortal();
  }

  function switchCalcTab(tab) {
    document.querySelectorAll('#calcSubtabs .subtab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.calcTab === tab);
    });
    document.querySelectorAll('.calc-pane').forEach((p) => {
      p.style.display = p.id === 'calc-' + tab ? 'block' : 'none';
    });
  }

  function showScreen(screenId, calcTab, presetPlan) {
    activeScreenId = screenId;
    document.querySelectorAll('.screen').forEach((el) => {
      el.classList.toggle('active', el.id === 'screen-' + screenId);
    });
    document.querySelectorAll('.bottom-nav .nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === screenId);
    });
    document.getElementById('headerBackBtn').classList.toggle('visible', screenId !== 'home');

    if (screenId === 'calculators' && calcTab) switchCalcTab(calcTab);
    if (presetPlan) {
      document.getElementById('insPlan').value = presetPlan;
      syncInsPlanControls();
      renderInsuranceResult();
    }
    document.querySelector('.app-content').scrollTop = 0;
    syncInlinePortal();
  }
  window.LuckyNavHome = () => showScreen('home');

  // Hero Carousel
  function renderPromoSlide(index) {
    const slides = window.LUCKY_DATA.promoSlides;
    promoIdx = (index + slides.length) % slides.length;
    const s = slides[promoIdx];
    document.getElementById('promoTag').textContent = s.tag;
    document.getElementById('promoTitle').textContent = s.title;
    document.getElementById('promoDesc').textContent = s.desc;
    document.getElementById('promoCtaBtn').textContent = s.cta;

    const dotsWrap = document.getElementById('promoDots');
    dotsWrap.innerHTML = slides
      .map((_, i) => `<button type="button" class="carousel-dot ${i === promoIdx ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`)
      .join('');
    dotsWrap.querySelectorAll('.carousel-dot').forEach((d) => {
      d.addEventListener('click', () => renderPromoSlide(Number(d.dataset.slide)));
    });
  }

  // Track N Trace (Original India Post Live + S10 Decoder)
  function decodeConsignmentNumber(rawId) {
    const id = rawId.trim().toUpperCase();
    const prefix = id.slice(0, 2);
    const suffix = id.slice(-2);
    let type = 'India Post Trackable Article';
    if (['EE', 'EA', 'EB', 'EC', 'ED', 'EM', 'EW'].includes(prefix)) type = 'Speed Post (EMS)';
    else if (['RK', 'RL', 'RR', 'RM'].includes(prefix)) type = 'Registered Letter / Article';
    else if (['CP', 'CB', 'CX', 'CA'].includes(prefix)) type = 'Registered / Express Parcel';
    else if (/^\d{10,18}$/.test(id)) type = 'e-MO (Electronic Money Order)';

    const isS10 = /^[A-Z]{2}\d{9}[A-Z]{2}$/.test(id);
    const isEmo = /^\d{10,18}$/.test(id);
    const formatNote = isS10
      ? (suffix === 'IN' ? 'Valid 13-char India Post UPU S10 ID' : `Valid 13-char International UPU S10 (${suffix})`)
      : (isEmo ? 'Valid Numeric e-MO PNR Format' : 'Custom / Non-standard Format (Verify on India Post Portal)');

    return { id, type, suffix, isValidFormat: isS10 || isEmo, formatNote };
  }

  function renderRecentTracked() {
    const ids = getStored(STORAGE_KEYS.recentTrack, ['EE123456789IN', 'RK987654321IN']);
    const el = document.getElementById('recentTrackedList');
    el.innerHTML = ids
      .map((id) => {
        const mock = window.LUCKY_DATA.mockArticles[id];
        const decoded = decodeConsignmentNumber(id);
        const subtitle = mock ? `${mock.type} • ${mock.destination}` : `${decoded.type} • Tap to Track Live`;
        const pillText = mock ? 'Sample' : 'Track Live';
        const pillCls = mock ? mock.statusClass : 'status-transit';
        return `
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;margin-bottom:8px;" data-quick-open="${escapeHtml(decoded.id)}">
          <div>
            <div style="font-size:13px;font-weight:800;">${escapeHtml(decoded.id)}</div>
            <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(subtitle)}</div>
          </div>
          <span class="status-pill ${escapeHtml(pillCls)}">${escapeHtml(pillText)}</span>
        </div>`;
      })
      .join('');

    el.querySelectorAll('[data-quick-open]').forEach((card) => {
      card.addEventListener('click', () => {
        showScreen('track');
        trackArticle(card.dataset.quickOpen, false);
      });
    });
  }

  function trackArticle(rawId, launchPortal) {
    const id = (rawId || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!id || id.length < 6) {
      showToast('Enter a valid Consignment No. (e.g. EE123456789IN)');
      return;
    }
    document.getElementById('trackInput').value = id;
    const decoded = decodeConsignmentNumber(id);
    const sample = window.LUCKY_DATA.mockArticles[id];

    const list = getStored(STORAGE_KEYS.recentTrack, ['EE123456789IN', 'RK987654321IN']);
    setStored(STORAGE_KEYS.recentTrack, [id, ...list.filter((x) => x !== id)].slice(0, 6));
    renderRecentTracked();

    const trackUrl = decoded.type.indexOf('e-MO') >= 0
      ? 'https://www.indiapost.gov.in/track-result/moneyorder'
      : 'https://www.indiapost.gov.in/';

    let extraHtml = '';
    if (sample) {
      const eventsHtml = sample.events
        .map(
          (ev, idx) => `
        <div class="timeline-item ${idx === 0 ? 'latest' : ''}">
          <span class="timeline-dot"></span>
          <div class="timeline-event">${escapeHtml(ev.event)}</div>
          <div class="timeline-meta">${escapeHtml(ev.office)} • ${escapeHtml(ev.date)}</div>
        </div>`
        )
        .join('');
      extraHtml = `
        <div class="kv-list" style="margin-top:8px;">
          <div class="kv-row"><span>Origin (Sample)</span><strong>${escapeHtml(sample.origin)}</strong></div>
          <div class="kv-row"><span>Destination (Sample)</span><strong>${escapeHtml(sample.destination)}</strong></div>
          <div class="kv-row"><span>Booked On (Sample)</span><strong>${escapeHtml(sample.bookedOn)}</strong></div>
          <div class="kv-row"><span>ePOD / Delivery</span><strong>${escapeHtml(sample.deliveredTo)}</strong></div>
        </div>
        <div class="section-header" style="margin-bottom:4px;"><span class="section-title" style="font-size:12px;">Sample Format Timeline (Not Live Data)</span></div>
        <div class="timeline">${eventsHtml}</div>`;
    }

    document.getElementById('trackResultContainer').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${escapeHtml(id)}</span>
          <span class="badge ${sample ? 'badge-gold' : 'badge-green'}">${sample ? 'Sample Format Demo' : 'Ready for Live Track'}</span>
        </div>
        <div class="kv-list">
          <div class="kv-row"><span>Detected Service</span><strong>${escapeHtml(decoded.type)}</strong></div>
          <div class="kv-row"><span>Barcode Validation</span><strong>${escapeHtml(decoded.formatNote)}</strong></div>
          <div class="kv-row"><span>India Post Helpline</span><strong>1800-266-6868 (Toll-Free)</strong></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" id="launchLiveTrackBtn" class="btn-primary" style="flex:1;min-width:190px;">Track Live on Official India Post ↗</button>
          <button type="button" id="copyTrackIdBtn" class="btn-outline">Copy No.</button>
        </div>
        ${extraHtml}
      </div>
    `;

    document.getElementById('launchLiveTrackBtn').addEventListener('click', () => {
      trackDecodeView = false;
      document.getElementById('trackDecodeToggleBtn').classList.remove('active');
      if (hasAndroidInline()) {
        copyText(id);
        showToast(`Loaded ${id} inside embedded tracker`);
        syncInlinePortal({ url: trackUrl, trackId: id, forceReload: false });
      } else {
        openIndiaPostPortal(trackUrl, `India Post • Track ${id}`, id);
      }
    });
    document.getElementById('copyTrackIdBtn').addEventListener('click', () => {
      copyText(id);
      showToast(`Copied ${id}`);
    });

    if (launchPortal) {
      copyText(id);
      trackDecodeView = false;
      document.getElementById('trackDecodeToggleBtn').classList.remove('active');
      trackPortalMode = decoded.type.indexOf('e-MO') >= 0 ? 'moneyorder' : 'article';
      document.querySelectorAll('[data-track-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.trackMode === trackPortalMode);
      });
      if (hasAndroidInline()) {
        showToast(`Copied ${id} — tracking live inside app`);
        syncInlinePortal({ url: trackUrl, trackId: id, forceReload: false });
      } else {
        showToast(`Copied ${id} — opening official India Post Tracker`);
        openIndiaPostPortal(trackUrl, `India Post • Track ${id}`, id);
      }
    }
  }

  // e-Post Office Customer Store
  function getEpostTarget(action) {
    if (action === 'home') return { url: 'https://www.epostoffice.gov.in/', js: '' };
    if (action === 'eipo') return { url: 'https://www.epostoffice.gov.in/Home/eIPO', js: '' };
    if (action === 'login') return { url: 'https://www.epostoffice.gov.in/Home/login', js: '' };
    if (action === 'orders') return { url: 'https://www.epostoffice.gov.in/Order/Order', js: '' };
    if (action.startsWith('cat:')) {
      const catId = action.slice(4);
      const js = `(function(){try{if(typeof searchProductCat==='function'){searchProductCat(${catId});}}catch(e){}})();`;
      return { url: 'https://www.epostoffice.gov.in/', js };
    }
    return { url: 'https://www.epostoffice.gov.in/', js: '' };
  }

  function handleEpostAction(action) {
    document.querySelectorAll('#epostCatChips .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.epostAction === action);
    });
    const target = getEpostTarget(action);
    if (hasAndroidInline()) {
      epostCatalogView = false;
      document.getElementById('epostCatalogToggleBtn').classList.remove('active');
      syncInlinePortal({
        url: target.url,
        jsCommand: target.js,
        forceReload: action === 'home' || target.url !== 'https://www.epostoffice.gov.in/'
      });
    } else {
      openIndiaPostPortal(target.url, 'India Post • e-Post Office Store', '');
    }
  }

  function renderEpostCatalog() {
    const el = document.getElementById('epostWebCatalog');
    const cardsHtml = EPOST_CATALOG.map((item) => `
      <div class="epost-prod-card">
        <div>
          <div style="font-size:18px;margin-bottom:4px;">${item.icon}</div>
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.desc)}</span>
        </div>
        <button type="button" class="btn-red-sm" style="width:100%;justify-content:center;" data-epost-card="${escapeHtml(item.action)}">Browse &amp; Buy</button>
      </div>`).join('');

    el.innerHTML = `
      <div class="card" style="margin-bottom:10px;">
        <div class="card-title">
          <span>Official India Post e-Post Office</span>
          <span class="badge badge-green">epostoffice.gov.in</span>
        </div>
        <p style="font-size:11.5px;color:var(--text-secondary);line-height:1.4;margin-bottom:8px;">Buy Definitive &amp; Commemorative Stamps, Customized My Stamp, Ganga Jal, National Flag, First Day Covers, and e-IPO directly from Department of Posts.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary" style="flex:1;" data-epost-card="home">Open Live e-Post Store ↗</button>
          <button type="button" class="btn-outline" data-epost-card="login">Customer Login / Cart</button>
        </div>
      </div>
      <div class="epost-grid">${cardsHtml}</div>`;

    el.querySelectorAll('[data-epost-card]').forEach((btn) => {
      btn.addEventListener('click', () => handleEpostAction(btn.dataset.epostCard));
    });
  }

  // Real-Time Pincode & Post Office Directory
  const OFFLINE_PINCODE_SEED = {
    '534250': [
      { Name: 'Lankalakoderu', BranchType: 'Sub Post Office', DeliveryStatus: 'Delivery', Circle: 'Andhra Pradesh', District: 'West Godavari', Division: 'Bhimavaram', Region: 'Vijayawada', Block: 'NA', State: 'Andhra Pradesh', Country: 'India', Pincode: '534250' },
      { Name: 'Aratlakatta', BranchType: 'Branch Post Office', DeliveryStatus: 'Delivery', Circle: 'Andhra Pradesh', District: 'West Godavari', Division: 'Bhimavaram', Region: 'Vijayawada', Block: 'NA', State: 'Andhra Pradesh', Country: 'India', Pincode: '534250' }
    ]
  };

  function getPincodeCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.pincodeCache);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function savePincodeCache(key, offices) {
    try {
      const cache = getPincodeCache();
      cache[key] = { ts: Date.now(), offices: offices.slice(0, 80) };
      const keys = Object.keys(cache);
      if (keys.length > 15) {
        delete cache[keys[0]];
      }
      localStorage.setItem(STORAGE_KEYS.pincodeCache, JSON.stringify(cache));
    } catch {
      // Ignore storage limit
    }
  }

  function renderPincodeResults() {
    const statusEl = document.getElementById('pincodeDirectoryStatus');
    const resultsEl = document.getElementById('pincodeDirectoryResults');
    const filterWrap = document.getElementById('pincodeFilterWrap');
    const refineText = (document.getElementById('pincodeRefineInput').value || '').trim().toLowerCase();

    if (!activePincodeOffices || activePincodeOffices.length === 0) {
      filterWrap.style.display = 'none';
      resultsEl.innerHTML = '';
      return;
    }

    filterWrap.style.display = 'block';
    const filtered = activePincodeOffices.filter((po) => {
      if (activeBranchFilter === 'Delivery' && String(po.DeliveryStatus || '').toLowerCase() !== 'delivery') return false;
      if (activeBranchFilter === 'HOSO' && String(po.BranchType || '').toLowerCase().indexOf('branch') >= 0) return false;
      if (activeBranchFilter === 'BO' && String(po.BranchType || '').toLowerCase().indexOf('branch') < 0) return false;
      if (refineText) {
        const hay = `${po.Name} ${po.Pincode} ${po.BranchType} ${po.Division} ${po.District} ${po.Region} ${po.Circle} ${po.State} ${po.Block}`.toLowerCase();
        if (hay.indexOf(refineText) < 0) return false;
      }
      return true;
    });

    const sourceBadge = activePincodeSource === 'live'
      ? '<span class="badge badge-green"><span class="live-pulse"></span>Live India Post API</span>'
      : '<span class="badge badge-gold">Cached / Offline Fallback</span>';

    statusEl.innerHTML = `
      <div class="dir-summary-bar">
        <span>Showing ${filtered.length} of ${activePincodeOffices.length} Post Offices for "${escapeHtml(activePincodeQuery)}"</span>
        ${sourceBadge}
      </div>`;

    if (filtered.length === 0) {
      resultsEl.innerHTML = '<div class="card"><p style="font-size:12.5px;color:var(--text-muted);">No post offices match the current filter.</p></div>';
      return;
    }

    resultsEl.innerHTML = filtered
      .map((po, idx) => {
        const isDel = String(po.DeliveryStatus || '').toLowerCase() === 'delivery';
        const delBadge = `<span class="badge ${isDel ? 'badge-green' : 'badge-red'}">${escapeHtml(po.DeliveryStatus || 'N/A')}</span>`;
        const blockVal = po.Block && po.Block !== 'NA' ? po.Block : '—';
        return `
        <div class="po-card">
          <div class="po-card-head">
            <div>
              <div class="po-card-title">${escapeHtml(po.Name)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${escapeHtml(po.BranchType || 'Post Office')} • ${delBadge}</div>
            </div>
            <span class="po-card-pin">PIN ${escapeHtml(po.Pincode)}</span>
          </div>
          <div class="po-meta-grid">
            <span>Division: <strong>${escapeHtml(po.Division || '—')}</strong></span>
            <span>Region: <strong>${escapeHtml(po.Region || '—')}</strong></span>
            <span>Circle: <strong>${escapeHtml(po.Circle || '—')}</strong></span>
            <span>District: <strong>${escapeHtml(po.District || '—')}</strong></span>
            <span>State: <strong>${escapeHtml(po.State || '—')}</strong></span>
            <span>Block / Taluk: <strong>${escapeHtml(blockVal)}</strong></span>
          </div>
          <div class="po-card-actions">
            <button type="button" class="btn-outline" style="padding:5px 10px;font-size:11px;" data-copy-po="${idx}">Copy Details</button>
            <button type="button" class="btn-red-sm" style="padding:5px 10px;font-size:11px;" data-locate-po="${idx}">Locate on India Post ↗</button>
          </div>
        </div>`;
      })
      .join('');

    resultsEl.querySelectorAll('[data-copy-po]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const po = filtered[Number(btn.dataset.copyPo)];
        if (!po) return;
        const txt = `${po.Name} (${po.BranchType}), PIN: ${po.Pincode}, Division: ${po.Division}, Region: ${po.Region}, Circle: ${po.Circle}, District: ${po.District}, State: ${po.State} [${po.DeliveryStatus}]`;
        copyText(txt);
        showToast(`Copied ${po.Name} (${po.Pincode})`);
      });
    });

    resultsEl.querySelectorAll('[data-locate-po]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const po = filtered[Number(btn.dataset.locatePo)];
        if (!po) return;
        openIndiaPostPortal('https://www.indiapost.gov.in/locate-postoffice', `India Post • ${po.Name} (${po.Pincode})`, po.Pincode);
      });
    });
  }

  async function searchPincodeDirectory(rawQuery, opts) {
    const q = (rawQuery || '').trim();
    const silent = opts && opts.silent;
    if (!q || q.length < 3) {
      if (!silent) showToast('Enter a 6-digit PIN code or at least 3 letters of a Post Office name');
      return;
    }
    document.getElementById('pincodeQueryInput').value = q;
    document.getElementById('pincodeRefineInput').value = '';
    activeBranchFilter = 'ALL';
    document.querySelectorAll('#pincodeBranchChips .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.branchFilter === 'ALL');
    });

    const isPin = /^\d{6}$/.test(q);
    const cacheKey = q.toLowerCase();
    const statusEl = document.getElementById('pincodeDirectoryStatus');
    const resultsEl = document.getElementById('pincodeDirectoryResults');

    statusEl.innerHTML = `
      <div class="dir-summary-bar">
        <span>Querying real-time India Post directory for "${escapeHtml(q)}"...</span>
        <span class="badge badge-blue">Fetching...</span>
      </div>`;

    const endpoint = isPin
      ? `https://api.postalpincode.in/pincode/${q}`
      : `https://api.postalpincode.in/postoffice/${encodeURIComponent(q)}`;

    try {
      const resp = await fetch(endpoint, { method: 'GET' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const payload = await resp.json();
      const first = Array.isArray(payload) ? payload[0] : null;
      if (first && first.Status === 'Success' && Array.isArray(first.PostOffice) && first.PostOffice.length > 0) {
        activePincodeQuery = q;
        activePincodeOffices = first.PostOffice;
        activePincodeSource = 'live';
        savePincodeCache(cacheKey, first.PostOffice);
        renderPincodeResults();
        return;
      }
      activePincodeQuery = q;
      activePincodeOffices = [];
      document.getElementById('pincodeFilterWrap').style.display = 'none';
      statusEl.innerHTML = `<div class="dir-summary-bar"><span>No matching Post Office found for "${escapeHtml(q)}"</span><span class="badge badge-red">Not Found</span></div>`;
      resultsEl.innerHTML = `
        <div class="card">
          <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:8px;">Try entering a 6-digit PIN code (e.g. 534250) or exact Post Office / village name, or search directly on the official portal.</p>
          <button type="button" class="btn-primary" id="fallbackLocatePoBtn">Search on Official India Post Locate PO ↗</button>
        </div>`;
      document.getElementById('fallbackLocatePoBtn').addEventListener('click', () => {
        openIndiaPostPortal('https://www.indiapost.gov.in/locate-postoffice', 'India Post • Locate Post Office', q);
      });
    } catch {
      const cache = getPincodeCache();
      const cached = (cache[cacheKey] && cache[cacheKey].offices) || OFFLINE_PINCODE_SEED[q] || null;
      if (cached && cached.length > 0) {
        activePincodeQuery = q;
        activePincodeOffices = cached;
        activePincodeSource = 'offline';
        renderPincodeResults();
      } else {
        activePincodeOffices = [];
        document.getElementById('pincodeFilterWrap').style.display = 'none';
        statusEl.innerHTML = `<div class="dir-summary-bar"><span>Unable to reach live directory (check internet connection)</span><span class="badge badge-red">Offline</span></div>`;
        resultsEl.innerHTML = `
          <div class="card">
            <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:8px;">Real-time lookup requires an active mobile/Wi-Fi connection. Tap below to open the official India Post portal.</p>
            <button type="button" class="btn-primary" id="offlineLocatePoBtn">Open Official India Post Locate PO ↗</button>
          </div>`;
        document.getElementById('offlineLocatePoBtn').addEventListener('click', () => {
          openIndiaPostPortal('https://www.indiapost.gov.in/locate-postoffice', 'India Post • Locate Post Office', q);
        });
      }
    }
  }

  // POSB Saving Schemes
  function renderAllPosbRatesTable() {
    const schemes = Object.values(window.LUCKY_DATA.posbSchemes);
    const fmt = window.LuckyCalculators.formatINR;
    const rows = schemes
      .map(
        (s) => `
      <tr>
        <td><strong>${escapeHtml(s.shortName)}</strong></td>
        <td><strong>${s.rate}%</strong></td>
        <td>${fmt(s.minDeposit)}</td>
        <td>${s.maxDeposit ? fmt(s.maxDeposit) : 'No Limit'}</td>
        <td>${escapeHtml(s.compounding)}</td>
      </tr>`
      )
      .join('');
    document.getElementById('allPosbTable').innerHTML = `
      <thead><tr><th>Scheme</th><th>Rate</th><th>Min</th><th>Max</th><th>Compounding</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  function syncPosbDefaults(resetAmount) {
    const id = document.getElementById('posbScheme').value;
    const s = window.LUCKY_DATA.posbSchemes[id];
    const amtInput = document.getElementById('posbAmount');
    const amtLabel = document.getElementById('posbAmountLabel');
    const tenInput = document.getElementById('posbTenure');

    amtLabel.textContent = s.inputMode === 'monthly' ? 'Monthly Deposit (₹)' : s.inputMode === 'annual' ? 'Annual Deposit (₹)' : 'Lump Sum Deposit (₹)';
    if (resetAmount) amtInput.value = s.defaultAmount;
    tenInput.value = s.defaultTenure === 9.5833 ? '9.58' : s.defaultTenure;
    tenInput.disabled = s.tenureLocked;

    const fmt = window.LuckyCalculators.formatINR;
    const maxTxt = s.maxJoint ? `${fmt(s.maxDeposit)} (Single) / ${fmt(s.maxJoint)} (Joint)` : s.maxDeposit ? fmt(s.maxDeposit) : 'No upper limit';
    document.getElementById('posbLimitsHint').textContent = `Min: ${fmt(s.minDeposit)} • Max: ${maxTxt} • ${s.taxStatus}`;
  }

  function renderPOSBResult() {
    const id = document.getElementById('posbScheme').value;
    const res = window.LuckyCalculators.calculatePOSB(id, document.getElementById('posbAmount').value, document.getElementById('posbTenure').value);
    const fmt = window.LuckyCalculators.formatINR;
    const invPct = Math.round((res.invested / Math.max(1, res.maturity)) * 100);
    const warningsHtml = res.warnings.length
      ? `<div class="formula-box" style="border-left-color:#d97706;margin-bottom:10px;"><strong>Limit Notice:</strong> ${res.warnings.map(escapeHtml).join(' ')}</div>`
      : '';

    document.getElementById('posbSummaryContainer').innerHTML = `
      ${warningsHtml}
      <div class="hero-result">
        <div class="hero-result-label">${escapeHtml(res.scheme.name)} • ${res.scheme.rate}% p.a.</div>
        <div class="hero-result-value">${fmt(res.maturity, 2)}</div>
        <div class="split-bar">
          <div class="bar-a" style="width:${invPct}%"></div>
          <div class="bar-b" style="width:${100 - invPct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);">
          <span>■ Invested (${invPct}%)</span>
          <span style="color:var(--warning);font-weight:700;">■ Interest (${100 - invPct}%)</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-box"><span>Total Invested</span><strong>${fmt(res.invested, 2)}</strong></div>
          <div class="kpi-box"><span>Total Interest</span><strong style="color:var(--success);">${fmt(res.totalInterest, 2)}</strong></div>
          <div class="kpi-box"><span>${res.periodicPayout ? escapeHtml(res.periodicPayout.label) : 'Compounding'}</span><strong>${res.periodicPayout ? fmt(res.periodicPayout.value, 2) : escapeHtml(res.scheme.compounding)}</strong></div>
        </div>
        <div class="formula-box">
          <strong>Exact Rule:</strong> ${escapeHtml(res.scheme.payoutRule)}<br/>
          <code>${escapeHtml(res.scheme.formulaText)}</code>
        </div>
      </div>
    `;

    const rows = res.schedule
      .map(
        (r) => `
      <tr>
        <td><strong>Yr ${escapeHtml(r.year)}</strong></td>
        <td>${fmt(r.deposit, 0)}</td>
        <td style="color:var(--success);font-weight:700;">+${fmt(r.interest, 2)}</td>
        <td><strong>${fmt(r.balance, 2)}</strong></td>
      </tr>`
      )
      .join('');
    document.getElementById('posbScheduleTable').innerHTML = `
      <thead><tr><th>Year</th><th>Deposit</th><th>Interest</th><th>Balance</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  function populatePlanTargets(plan, age, selectEl, labelEl) {
    let options = [];
    if (plan.modeType === 'maturityAge') {
      labelEl.textContent = 'Maturity Age';
      options = plan.maturityOptions.filter((m) => m >= age + 5);
      if (!options.length) options = [60];
      selectEl.innerHTML = options.map((m) => `<option value="${m}">${m} Yrs (Term ${m - age}y)</option>`).join('');
      if (options.includes(60)) selectEl.value = '60';
    } else if (plan.modeType === 'ceasingAge') {
      labelEl.textContent = 'Ceasing Age';
      options = plan.ceasingOptions.filter((c) => c >= age + 5);
      if (!options.length) options = [60];
      selectEl.innerHTML = options.map((c) => `<option value="${c}">Cease ${c} (${c - age}y pay)</option>`).join('');
      if (options.includes(58)) selectEl.value = '58';
    } else {
      labelEl.textContent = 'Policy Term';
      let terms = plan.termOptions.slice();
      if (plan.id === 'pli_sumangal' && age > 40) terms = terms.filter((t) => t <= 15);
      selectEl.innerHTML = terms.map((t) => `<option value="${t}">${t} Years</option>`).join('');
    }
  }

  function renderBonusRatesTable() {
    const plans = Object.values(window.LUCKY_DATA.insurancePlans);
    const fmt = window.LuckyCalculators.formatINR;
    const rows = plans
      .map(
        (p) => `
      <tr>
        <td><strong>${escapeHtml(p.category)}</strong></td>
        <td>${escapeHtml(p.name.replace(/^(PLI|RPLI) — /, ''))}</td>
        <td><strong>₹${p.bonusPer1000}</strong></td>
        <td>${fmt(p.maxSA)}</td>
      </tr>`
      )
      .join('');
    document.getElementById('bonusRatesTable').innerHTML = `
      <thead><tr><th>Type</th><th>Plan</th><th>Bonus/1k</th><th>Max SA</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  function syncInsPlanControls() {
    const planId = document.getElementById('insPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const ageInput = document.getElementById('insAge');
    const saInput = document.getElementById('insSA');

    ageInput.min = plan.minAge;
    ageInput.max = plan.maxAge;
    const defaultAge = plan.minAge < 15 ? 10 : 32;
    const age = Math.max(plan.minAge, Math.min(plan.maxAge, Number(ageInput.value) || defaultAge));
    ageInput.value = age;

    saInput.min = plan.minSA;
    saInput.max = plan.maxSA;
    if (Number(saInput.value) > plan.maxSA) saInput.value = plan.maxSA;
    if (Number(saInput.value) < plan.minSA) saInput.value = plan.minSA;

    populatePlanTargets(plan, age, document.getElementById('insTarget'), document.getElementById('insTargetLabel'));
    document.getElementById('insPlanSummary').textContent = plan.summary;
  }

  function buildMaturityMatrixCard(planId, age, sumAssured, freq, includeLegacyGst, selectedMatAge) {
    const list = window.LuckyCalculators.getMaturityMatrix(planId, age, sumAssured, freq, includeLegacyGst);
    if (!list.length) return '';
    const fmt = window.LuckyCalculators.formatINR;
    const rows = list
      .map(
        (m) => `
      <tr class="${m.maturityAge === selectedMatAge ? 'highlight-row' : ''}">
        <td><strong>${m.maturityAge}</strong></td>
        <td>${m.term}y</td>
        <td>${fmt(m.grossModal)}</td>
        <td>${fmt(m.saRebateModal)}</td>
        <td>${fmt(m.gstYear1)}</td>
        <td><strong>${fmt(m.modalPayableYear1)}</strong></td>
        <td>${fmt(m.totalBonus)}</td>
        <td><strong>${fmt(m.maturityBasePlusBonus)}</strong></td>
      </tr>`
      )
      .join('');
    return `
      <div class="card">
        <div class="card-title"><span>All Maturity Ages Quotation (${escapeHtml(list[0].freqLabel)})</span><span class="badge badge-blue">Dak Sewa Format</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Mat. Age</th><th>Dur.</th><th>Premium</th><th>Rebate</th><th>Tax</th><th>Net Prem.</th><th>Total Bonus</th><th>Maturity</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <p class="help-hint" style="margin-top:6px;">* Terminal Bonus of ₹20 per ₹10,000 SA (max ₹1,000) applies additionally for WLA &amp; EA policies with term ≥ 20 years.</p>
      </div>`;
  }

  function renderInsuranceResult() {
    const planId = document.getElementById('insPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const targetVal = Number(document.getElementById('insTarget').value);
    const freq = document.getElementById('insFreq').value;
    const legacyGst = document.getElementById('insLegacyGst').checked;

    const res = window.LuckyCalculators.calculateInsurance({
      planId,
      sumAssured: document.getElementById('insSA').value,
      age: document.getElementById('insAge').value,
      targetAge: plan.modeType !== 'fixedTerm' ? targetVal : undefined,
      fixedTerm: plan.modeType === 'fixedTerm' ? targetVal : undefined,
      frequency: freq,
      includeLegacyGst: legacyGst
    });

    const fmt = window.LuckyCalculators.formatINR;
    const exactBadge = res.isExactTable
      ? '<span class="badge badge-green">Exact Official PDF Table</span>'
      : '<span class="badge badge-blue">Calibrated Modal Rate</span>';

    const matrixHtml = buildMaturityMatrixCard(planId, res.age, res.sumAssured, freq, legacyGst, res.maturityAge);
    const survivalHtml = res.survivalBenefits.length
      ? `
      <div class="card">
        <div class="card-title"><span>Money-Back Survival Payout Schedule</span><span class="badge badge-gold">Periodic Cash</span></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Policy Year</th><th>Payout Description</th><th>Amount</th></tr></thead>
            <tbody>
              ${res.survivalBenefits.map((sb) => `<tr><td><strong>Year ${sb.year}</strong></td><td>${escapeHtml(sb.label)}</td><td><strong>${fmt(sb.amount)}</strong></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`
      : '';

    document.getElementById('insResultContainer').innerHTML = `
      <div class="hero-result">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
          <span class="hero-result-label">${escapeHtml(res.plan.name)} (${escapeHtml(res.freqLabel)} Net Premium)</span>
          ${exactBadge}
        </div>
        <div class="hero-result-value">${fmt(res.modalPayableYear1)} <span style="font-size:12px;font-weight:700;color:var(--text-secondary);">/ ${escapeHtml(res.freqLabel)}</span></div>
        <div class="kpi-grid">
          <div class="kpi-box"><span>Total Premium Paid</span><strong>${fmt(res.totalPremiumPaid)}</strong></div>
          <div class="kpi-box"><span>Total Bonus (₹${res.plan.bonusPer1000}/1k)</span><strong style="color:var(--success);">${fmt(res.totalBonus)}</strong></div>
          <div class="kpi-box"><span>Maturity (SA + Bonus)</span><strong style="color:var(--red-700);">${fmt(res.maturityBasePlusBonus)}</strong></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;" class="no-print">
          <button type="button" id="downloadInsPdfBtn" class="btn-primary" style="flex:1;min-width:160px;">Download PDF Quote</button>
          <button type="button" id="shareInsPdfBtn" class="btn-outline">Share PDF</button>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>Exact PDF Breakdown</span></div>
        <div class="kv-list">
          <div class="kv-row"><span>Entry → Maturity Age</span><strong>${res.age} → ${res.maturityAge} yrs (${res.term}y cover, ${res.payingTerm}y pay)</strong></div>
          <div class="kv-row"><span>Official Table Rate</span><strong>${escapeHtml(res.tableRateLabel)}</strong></div>
          <div class="kv-row"><span>Gross Modal Premium</span><strong>${fmt(res.grossModal)}</strong></div>
          <div class="kv-row"><span>Sum Assured Rebate</span><strong style="color:var(--success);">- ${fmt(res.saRebateModal)}</strong></div>
          ${res.advanceRebateAmount > 0 ? `<div class="kv-row"><span>Advance Mode Rebate</span><strong style="color:var(--success);">- ${fmt(res.advanceRebateAmount)}</strong></div>` : ''}
          <div class="kv-row"><span>GST</span><strong>${res.gstYear1 > 0 ? fmt(res.gstYear1) : '₹0 (0% Exempt)'}</strong></div>
          <div class="kv-row"><span>Bonus per Annum</span><strong>${fmt(res.annualBonus)} / yr</strong></div>
          <div class="kv-row"><span>Terminal Bonus (Term ≥ 20y)</span><strong>${fmt(res.terminalBonus)} ${res.terminalBonus > 0 ? '(Total ' + fmt(res.totalWithTerminal) + ')' : ''}</strong></div>
          <div class="kv-row"><span>Medical Check (PDF Rule)</span><strong>${escapeHtml(res.medicalStatus)}</strong></div>
          <div class="kv-row"><span>Loan / Surrender</span><strong>${res.plan.loanYears ? 'Loan ' + res.plan.loanYears + 'y • Surrender ' + res.plan.surrenderYears + 'y' : 'Not Available'}</strong></div>
        </div>
      </div>
      ${matrixHtml}
      ${survivalHtml}
    `;

    const insPdfOpts = { res, proposerName: 'Illustration Quote', mobileOrPin: '-' };
    document.getElementById('downloadInsPdfBtn').addEventListener('click', () => {
      if (window.LuckyPdf) {
        const fn = window.LuckyPdf.downloadQuotePdf(insPdfOpts);
        showToast('Downloading ' + fn);
      }
    });
    document.getElementById('shareInsPdfBtn').addEventListener('click', () => {
      if (window.LuckyPdf) window.LuckyPdf.shareQuotePdf(insPdfOpts);
    });
  }

  // Live Quote
  function syncQuoteTargets() {
    const planId = document.getElementById('qPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const dobAge = window.LuckyCalculators.ageNextBirthday(document.getElementById('qDob').value) || 32;
    const clampedAge = Math.max(plan.minAge, Math.min(plan.maxAge, dobAge));
    const saInput = document.getElementById('qSA');
    saInput.min = plan.minSA;
    saInput.max = plan.maxSA;
    if (Number(saInput.value) > plan.maxSA) saInput.value = plan.maxSA;
    if (Number(saInput.value) < plan.minSA) saInput.value = plan.minSA;
    populatePlanTargets(plan, clampedAge, document.getElementById('qTarget'), document.getElementById('qTargetLabel'));
  }

  function renderLiveQuote() {
    const name = document.getElementById('qName').value.trim() || 'Valued Citizen';
    const rawAge = window.LuckyCalculators.ageNextBirthday(document.getElementById('qDob').value) || 32;
    const mobileOrPin = document.getElementById('qMobile').value.trim() || '—';
    const planId = document.getElementById('qPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const clampedAge = Math.max(plan.minAge, Math.min(plan.maxAge, rawAge));
    const targetVal = Number(document.getElementById('qTarget').value);
    const freq = document.getElementById('qFreq').value;

    const res = window.LuckyCalculators.calculateInsurance({
      planId,
      sumAssured: document.getElementById('qSA').value,
      age: clampedAge,
      targetAge: plan.modeType !== 'fixedTerm' ? targetVal : undefined,
      fixedTerm: plan.modeType === 'fixedTerm' ? targetVal : undefined,
      frequency: freq,
      includeLegacyGst: false
    });

    const fmt = window.LuckyCalculators.formatINR;
    const adv = window.LUCKY_DATA.contactAdvisor;
    const quoteRef = 'LIQ-' + String(Date.now()).slice(-6);
    const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const matrixHtml = buildMaturityMatrixCard(planId, res.age, res.sumAssured, freq, false, res.maturityAge);

    document.getElementById('quotePreviewContainer').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>PLI / RPLI Quotation Report • ${escapeHtml(quoteRef)}</span>
          <span class="badge badge-green">${escapeHtml(todayStr)}</span>
        </div>
        <div class="hero-result">
          <div class="hero-result-label">${escapeHtml(res.plan.name)} — ${escapeHtml(res.freqLabel)} Net Premium</div>
          <div class="hero-result-value">${fmt(res.modalPayableYear1)}</div>
          <div class="kpi-grid">
            <div class="kpi-box"><span>Sum Assured</span><strong>${fmt(res.sumAssured)}</strong></div>
            <div class="kpi-box"><span>Bonus (₹${res.plan.bonusPer1000}/1k)</span><strong style="color:var(--success);">${fmt(res.totalBonus)}</strong></div>
            <div class="kpi-box"><span>Maturity Value</span><strong style="color:var(--red-700);">${fmt(res.maturityBasePlusBonus)}</strong></div>
          </div>
        </div>
        <div class="kv-list">
          <div class="kv-row"><span>Proposer</span><strong>${escapeHtml(name)} (Age ${res.age}y)</strong></div>
          <div class="kv-row"><span>Mobile / PIN</span><strong>${escapeHtml(mobileOrPin)}</strong></div>
          <div class="kv-row"><span>Gross / Rebate / GST</span><strong>${fmt(res.grossModal)} / -${fmt(res.saRebateModal + res.advanceRebateAmount)} / ₹0</strong></div>
          <div class="kv-row"><span>Medical Eligibility</span><strong>${escapeHtml(res.medicalStatus)}</strong></div>
          <div class="kv-row"><span>Terminal Bonus (≥20y)</span><strong>${fmt(res.terminalBonus)}</strong></div>
        </div>
        <div class="formula-box">
          <strong>Contact for Proposal:</strong> ${escapeHtml(adv.name)}, ${escapeHtml(adv.designation)}, ${escapeHtml(adv.office)} • Cell: <strong>${escapeHtml(adv.phone)}</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;" class="no-print">
          <button type="button" id="downloadQuotePdfBtn" class="btn-primary" style="flex:1;min-width:170px;">Download Quote PDF</button>
          <button type="button" id="shareQuotePdfBtn" class="btn-outline">Share PDF</button>
          <button type="button" id="printQuoteBtn" class="btn-outline">Print</button>
          <a href="tel:${escapeHtml(adv.phone)}" class="btn-gold">Call ${escapeHtml(adv.phone)}</a>
          <a href="${escapeHtml(adv.portalUrl)}" data-portal-url="${escapeHtml(adv.portalUrl)}" data-portal-title="India Post • Dak Bima Portal" target="_blank" rel="noopener" class="btn-outline">Official Portal ↗</a>
        </div>
      </div>
      ${matrixHtml}
    `;

    const quotePdfOpts = { res, proposerName: name, mobileOrPin, quoteRef, dateStr: todayStr };
    document.getElementById('downloadQuotePdfBtn').addEventListener('click', () => {
      if (window.LuckyPdf) {
        const fn = window.LuckyPdf.downloadQuotePdf(quotePdfOpts);
        showToast('Downloading ' + fn);
      }
    });
    document.getElementById('shareQuotePdfBtn').addEventListener('click', () => {
      if (window.LuckyPdf) window.LuckyPdf.shareQuotePdf(quotePdfOpts);
    });
    document.getElementById('printQuoteBtn').addEventListener('click', () => {
      if (window.AndroidPdf && typeof window.AndroidPdf.printPage === 'function') {
        window.AndroidPdf.printPage();
      } else {
        window.print();
      }
    });
  }

  let lastCompareState = null;

  // Compare LIC & Private
  function renderComparison() {
    const cmpAge = document.getElementById('cmpAge').value;
    const cmpTerm = document.getElementById('cmpTerm').value;
    const cmpSA = document.getElementById('cmpSA').value;
    const cmpLegacyGst = document.getElementById('cmpLegacyGst').checked;
    const list = window.LuckyCalculators.compareInsurers(cmpAge, cmpTerm, cmpSA, cmpLegacyGst);
    const fmt = window.LuckyCalculators.formatINR;

    lastCompareState = {
      list: list.slice(),
      age: cmpAge,
      term: cmpTerm,
      sumAssured: cmpSA,
      includeLegacyGst: cmpLegacyGst,
      dateStr: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    const bestIrr = list.slice().sort((a, b) => b.irr - a.irr)[0];
    const lowestPrem = list.slice().sort((a, b) => a.annualPremium - b.annualPremium)[0];
    const highestBonus = list.slice().sort((a, b) => b.bonusRate - a.bonusRate)[0];

    document.getElementById('compareHighlights').innerHTML = `
      <div class="kpi-box"><span>Lowest Premium</span><strong style="color:var(--success);">${escapeHtml(lowestPrem.insurer)} (${fmt(lowestPrem.annualPremium)}/y)</strong></div>
      <div class="kpi-box"><span>Highest Bonus</span><strong style="color:var(--red-700);">${escapeHtml(highestBonus.insurer)} (₹${highestBonus.bonusRate}/1k)</strong></div>
      <div class="kpi-box"><span>Best Net IRR</span><strong style="color:var(--info);">${escapeHtml(bestIrr.insurer)} (${bestIrr.irr.toFixed(2)}%)</strong></div>
    `;

    const rows = list
      .sort((a, b) => b.irr - a.irr)
      .map(
        (r) => `
      <tr class="${r.id.startsWith('pli') ? 'highlight-row' : ''}">
        <td><strong>${escapeHtml(r.insurer)}</strong><br/><span style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(r.plan)}</span></td>
        <td><strong>${fmt(r.annualPremium)}</strong><br/><span style="font-size:10px;color:var(--text-muted);">~${fmt(r.monthlyApprox)}/m (${r.payingYears}y)</span></td>
        <td><strong>₹${r.bonusRate}</strong>/1k</td>
        <td><strong>${fmt(r.maturity)}</strong></td>
        <td><span class="badge ${r.irr >= 5 ? 'badge-green' : 'badge-blue'}">${r.irr.toFixed(2)}%</span></td>
        <td>${escapeHtml(r.csr)}</td>
      </tr>`
      )
      .join('');

    document.getElementById('compareTable').innerHTML = `
      <thead><tr><th>Insurer &amp; Plan</th><th>Annual Prem.</th><th>Bonus</th><th>Maturity</th><th>IRR</th><th>CSR</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  // Telugu Schemes Guide
  function renderTeluguSchemes() {
    const q = (document.getElementById('teluguSearchInput').value || '').trim().toLowerCase();
    const list = (window.LUCKY_TELUGU_SCHEMES || []).filter((s) => {
      if (activeTeluguCat !== 'ALL' && s.category !== activeTeluguCat) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.eligibility.toLowerCase().includes(q) ||
        s.benefits.toLowerCase().includes(q) ||
        s.rate.toLowerCase().includes(q)
      );
    });

    const container = document.getElementById('teluguSchemesList');
    if (!list.length) {
      container.innerHTML = `<div class="card"><p style="font-size:12.5px;color:var(--text-muted);">సరిపోలే పథకాలు కనుగొనబడలేదు.</p></div>`;
      return;
    }

    container.innerHTML = list
      .map(
        (s) => `
      <div class="telugu-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <h4>${escapeHtml(s.title)}</h4>
          <span class="badge badge-red">${escapeHtml(s.category)}</span>
        </div>
        <span class="t-rate">${escapeHtml(s.rate)}</span>
        <p><strong>అర్హత:</strong> ${escapeHtml(s.eligibility)}</p>
        <p><strong>పరిమితులు:</strong> ${escapeHtml(s.limits)}</p>
        <p><strong>కాలపరిమితి &amp; నియమాలు:</strong> ${escapeHtml(s.tenure)}</p>
        <p><strong>పన్ను:</strong> ${escapeHtml(s.tax)}</p>
        <p><strong>ప్రయోజనాలు:</strong> ${escapeHtml(s.benefits)}</p>
      </div>`
      )
      .join('');
  }

  // Citizen Charter & Rules
  function renderCharterSection() {
    const charterRows = window.LUCKY_DATA.citizenCharter
      .map(
        (c) => `
      <tr>
        <td><strong>${c.sl}</strong></td>
        <td style="white-space:normal;min-width:150px;"><strong>${escapeHtml(c.work)}</strong><br/><span style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(c.desc)}</span></td>
        <td><span class="badge badge-red">${escapeHtml(c.days)}</span></td>
      </tr>`
      )
      .join('');
    document.getElementById('charterTable').innerHTML = `
      <thead><tr><th>#</th><th>Nature of Work</th><th>Norm</th></tr></thead>
      <tbody>${charterRows}</tbody>`;

    document.getElementById('portalAnnouncementsList').innerHTML = window.LUCKY_DATA.portalAnnouncements
      .map(
        (a) => `
      <div class="kv-row" style="flex-direction:column;gap:3px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong>${escapeHtml(a.title)}</strong>
          <span class="badge badge-blue">${escapeHtml(a.badge)} • ${escapeHtml(a.date)}</span>
        </div>
        <span>${escapeHtml(a.desc)}</span>
      </div>`
      )
      .join('');

    document.getElementById('policyRulesGrid').innerHTML = window.LUCKY_DATA.policyRulesHighlights
      .map(
        (r) => `
      <div class="formula-box" style="margin-top:0;">
        <strong>${escapeHtml(r.title)}</strong><br/>
        <span>${escapeHtml(r.text)}</span>
      </div>`
      )
      .join('');
  }

  function openFormulasSheet() {
    openModal(
      'Official PDF Tables & Rules',
      `
      <div class="formula-box" style="margin-top:0;">
        <strong>1. Exact Official Rate Tables Integrated</strong><br/>
        • PLI: Table-I (Suraksha), Table-II/II-A/II-B/II-C (Santosh M/Q/HY/Y), Table-III (Suvidha), Table-IV (Sumangal), Table-V (Yugal Suraksha).<br/>
        • RPLI: Table-VII (Gram Suraksha Q/Y), Table-VIII (Gram Suvidha), Table-IX (Gram Santosh M/Q/Y), Table-X (Gram Sumangal), Table-XI (Gram Priya).
      </div>
      <div class="formula-box">
        <strong>2. Rebates, Terminal Bonus &amp; GST</strong><br/>
        • SA Rebate: <code>₹1/mo per ₹20,000 SA</code> (Yugal: ₹1 on ₹40k + ₹1 per ₹10k above ₹40k)<br/>
        • Terminal Bonus: <code>₹20 per ₹10,000 SA (max ₹1,000)</code> for WLA/EA ≥ 20y<br/>
        • GST on Individual Life Insurance: <code>0%</code> (Sep 2025+).
      </div>`
    );
  }

  function openNotificationsSheet() {
    document.getElementById('notifCount').style.display = 'none';
    const html = window.LUCKY_DATA.portalAnnouncements
      .map(
        (a) => `
      <div class="card" style="margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;">
          <span>${escapeHtml(a.title)}</span><span class="badge badge-blue">${escapeHtml(a.date)}</span>
        </div>
        <p style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${escapeHtml(a.desc)}</p>
      </div>`
      )
      .join('');
    openModal('Portal Announcements', html);
  }

  function openAdvisorSheet() {
    const adv = window.LUCKY_DATA.contactAdvisor;
    openModal(
      'Advisor & Helpline Support',
      `
      <div class="contact-banner" style="margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="advisor-photo.jpg" alt="${escapeHtml(adv.name)}" class="advisor-photo-sm" />
          <div>
            <h3>${escapeHtml(adv.name)}</h3>
            <p>${escapeHtml(adv.designation)} • ${escapeHtml(adv.office)} • Cell: ${escapeHtml(adv.phone)}</p>
          </div>
        </div>
        <a href="tel:${escapeHtml(adv.phone)}" class="btn-gold">Call</a>
      </div>
      <div class="card">
        <p style="font-size:12px;color:var(--text-secondary);line-height:1.5;">
          <strong>India Post Helpline:</strong> 1800-266-6868 (8 AM – 8 PM)<br/>
          <strong>Directorate:</strong> ${escapeHtml(adv.directorate)}
        </p>
      </div>`
    );
  }

  function init() {
    applyTheme(currentTheme);
    applyLanguage(currentLang);
    renderPromoSlide(0);
    renderRecentTracked();
    trackArticle('EE123456789IN', false);
    renderEpostCatalog();
    searchPincodeDirectory('534250', { silent: true });
    renderAllPosbRatesTable();
    syncPosbDefaults(true);
    renderPOSBResult();
    renderBonusRatesTable();
    syncInsPlanControls();
    renderInsuranceResult();
    syncQuoteTargets();
    renderLiveQuote();
    renderComparison();
    renderTeluguSchemes();
    renderCharterSection();

    document.getElementById('toggleFrameBtn').addEventListener('click', (e) => {
      const isFull = document.getElementById('appShell').classList.toggle('full-width');
      e.target.textContent = isFull ? 'Switch to Mobile Frame' : 'Switch to Full Width';
    });

    document.getElementById('headerBackBtn').addEventListener('click', () => showScreen('home'));
    document.getElementById('langBtn').addEventListener('click', () => {
      applyLanguage(currentLang === 'en' ? 'hi' : 'en');
      showToast(currentLang === 'hi' ? 'भाषा: हिन्दी' : 'Language: English');
    });
    document.getElementById('themeBtn').addEventListener('click', () => {
      applyTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
    document.getElementById('formulasBtn').addEventListener('click', openFormulasSheet);
    document.getElementById('homeBonusRulesBtn').addEventListener('click', openFormulasSheet);
    document.getElementById('svcBonusBtn').addEventListener('click', openFormulasSheet);
    document.getElementById('notifBtn').addEventListener('click', openNotificationsSheet);
    document.getElementById('chatFab').addEventListener('click', openAdvisorSheet);
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });

    document.getElementById('promoCtaBtn').addEventListener('click', () => {
      const act = window.LUCKY_DATA.promoSlides[promoIdx].action;
      if (act === 'quote' || act === 'savings') showScreen('calculators', act);
      else showScreen(act);
    });

    document.querySelectorAll('.bottom-nav .nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => showScreen(btn.dataset.tab));
    });

    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => showScreen(el.dataset.nav, el.dataset.calctab, el.dataset.preset));
    });

    document.querySelectorAll('#calcSubtabs .subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchCalcTab(btn.dataset.calcTab));
    });

    document.getElementById('trackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      trackArticle(document.getElementById('trackInput').value, true);
    });
    document.querySelectorAll('[data-sample-track]').forEach((btn) => {
      btn.addEventListener('click', () => trackArticle(btn.dataset.sampleTrack, false));
    });
    document.querySelectorAll('[data-track-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trackPortalMode = btn.dataset.trackMode;
        trackDecodeView = false;
        document.getElementById('trackDecodeToggleBtn').classList.remove('active');
        document.querySelectorAll('[data-track-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        const url = getTrackPortalUrl(trackPortalMode);
        if (hasAndroidInline()) {
          syncInlinePortal({ url, trackId: document.getElementById('trackInput').value, forceReload: true });
        } else {
          openIndiaPostPortal(url, 'India Post • Official Tracking', document.getElementById('trackInput').value);
        }
      });
    });
    document.getElementById('trackDecodeToggleBtn').addEventListener('click', (e) => {
      trackDecodeView = !trackDecodeView;
      e.currentTarget.classList.toggle('active', trackDecodeView);
      syncInlinePortal();
    });
    document.getElementById('trackBackPortalBtn').addEventListener('click', () => {
      if (window.AndroidPortal && window.AndroidPortal.portalGoBack) window.AndroidPortal.portalGoBack();
    });
    document.getElementById('trackReloadPortalBtn').addEventListener('click', () => {
      if (window.AndroidPortal && window.AndroidPortal.portalReload) window.AndroidPortal.portalReload();
    });

    document.querySelectorAll('#epostCatChips .chip').forEach((chip) => {
      chip.addEventListener('click', () => handleEpostAction(chip.dataset.epostAction));
    });
    document.getElementById('epostCatalogToggleBtn').addEventListener('click', (e) => {
      epostCatalogView = !epostCatalogView;
      e.currentTarget.classList.toggle('active', epostCatalogView);
      syncInlinePortal();
    });
    document.getElementById('epostBackPortalBtn').addEventListener('click', () => {
      if (window.AndroidPortal && window.AndroidPortal.portalGoBack) window.AndroidPortal.portalGoBack();
    });
    document.getElementById('epostReloadPortalBtn').addEventListener('click', () => {
      if (window.AndroidPortal && window.AndroidPortal.portalReload) window.AndroidPortal.portalReload();
    });
    window.addEventListener('resize', () => {
      if (activeScreenId === 'track' || activeScreenId === 'epost') {
        syncInlinePortal();
      }
    });

    document.getElementById('pincodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      searchPincodeDirectory(document.getElementById('pincodeQueryInput').value, { silent: false });
    });
    document.querySelectorAll('[data-pin-quick]').forEach((btn) => {
      btn.addEventListener('click', () => searchPincodeDirectory(btn.dataset.pinQuick, { silent: false }));
    });
    document.getElementById('pincodeRefineInput').addEventListener('input', renderPincodeResults);
    document.querySelectorAll('#pincodeBranchChips .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeBranchFilter = chip.dataset.branchFilter;
        document.querySelectorAll('#pincodeBranchChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
        renderPincodeResults();
      });
    });

    document.querySelectorAll('[data-portal-url]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (window.AndroidPortal && typeof window.AndroidPortal.openPortal === 'function') {
          e.preventDefault();
          openIndiaPostPortal(el.dataset.portalUrl, el.dataset.portalTitle || 'India Post Official Portal', '');
        } else if (el.tagName !== 'A') {
          openIndiaPostPortal(el.dataset.portalUrl, el.dataset.portalTitle || 'India Post Official Portal', '');
        }
      });
    });

    document.getElementById('posbScheme').addEventListener('change', () => { syncPosbDefaults(true); renderPOSBResult(); });
    document.getElementById('posbForm').addEventListener('submit', (e) => { e.preventDefault(); renderPOSBResult(); });

    document.getElementById('insPlan').addEventListener('change', () => { syncInsPlanControls(); renderInsuranceResult(); });
    document.getElementById('insAge').addEventListener('change', () => { syncInsPlanControls(); renderInsuranceResult(); });
    document.getElementById('insFreq').addEventListener('change', renderInsuranceResult);
    document.getElementById('insTarget').addEventListener('change', renderInsuranceResult);
    document.getElementById('insLegacyGst').addEventListener('change', renderInsuranceResult);
    document.getElementById('insForm').addEventListener('submit', (e) => { e.preventDefault(); renderInsuranceResult(); });

    document.getElementById('qPlan').addEventListener('change', () => { syncQuoteTargets(); renderLiveQuote(); });
    document.getElementById('qDob').addEventListener('change', () => { syncQuoteTargets(); renderLiveQuote(); });
    document.getElementById('qFreq').addEventListener('change', renderLiveQuote);
    document.getElementById('qTarget').addEventListener('change', renderLiveQuote);
    document.getElementById('quoteForm').addEventListener('submit', (e) => { e.preventDefault(); renderLiveQuote(); });

    document.getElementById('cmpLegacyGst').addEventListener('change', renderComparison);
    document.getElementById('compareForm').addEventListener('submit', (e) => { e.preventDefault(); renderComparison(); });
    document.getElementById('downloadComparePdfBtn').addEventListener('click', () => {
      if (!lastCompareState) renderComparison();
      if (window.LuckyPdf && lastCompareState) {
        const fn = window.LuckyPdf.downloadComparePdf(lastCompareState);
        showToast('Downloading ' + fn);
      }
    });
    document.getElementById('shareComparePdfBtn').addEventListener('click', () => {
      if (!lastCompareState) renderComparison();
      if (window.LuckyPdf && lastCompareState) window.LuckyPdf.shareComparePdf(lastCompareState);
    });
    document.getElementById('printCompareBtn').addEventListener('click', () => {
      if (window.AndroidPdf && typeof window.AndroidPdf.printPage === 'function') {
        window.AndroidPdf.printPage();
      } else {
        window.print();
      }
    });

    document.getElementById('teluguSearchInput').addEventListener('input', renderTeluguSchemes);
    document.querySelectorAll('#teluguFilterChips .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeTeluguCat = chip.dataset.tcat;
        document.querySelectorAll('#teluguFilterChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
        renderTeluguSchemes();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
