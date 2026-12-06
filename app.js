// Lucky Info (Dak Sewa UI) - Application Controller

(function () {
  const STORAGE_KEYS = {
    theme: 'lucky_info_theme',
    lang: 'lucky_info_lang',
    recentTrack: 'lucky_info_recent_track'
  };

  let currentTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
  let currentLang = localStorage.getItem(STORAGE_KEYS.lang) || 'en';
  let promoIdx = 0;
  let activeTeluguCat = 'ALL';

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
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('open');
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
  }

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

  // Track N Trace
  function generateFallbackArticle(rawId) {
    const id = rawId.trim().toUpperCase();
    const prefix = id.slice(0, 2);
    let type = 'Inland Speed Post';
    if (prefix === 'RK' || prefix === 'RL') type = 'Registered Letter';
    else if (prefix === 'CP') type = 'Business Parcel';
    else if (prefix === 'EM') type = 'Electronic Money Order (e-MO)';

    return {
      id,
      type,
      status: 'In Transit',
      statusClass: 'status-transit',
      origin: 'Vijayawada NSH (520001)',
      destination: 'Lankalakoderu SO (534247)',
      bookedOn: '05 Dec 2026, 10:15',
      tariff: '₹59.00',
      weight: '120 g',
      deliveredTo: 'Expected Delivery: 07 Dec 2026',
      isSimulated: true,
      events: [
        { date: '06 Dec 2026, 07:30', office: 'Bhimavaram NSH', event: 'Item Received at Destination Hub' },
        { date: '05 Dec 2026, 21:10', office: 'Vijayawada TMO', event: 'Item Dispatched' },
        { date: '05 Dec 2026, 14:40', office: 'Vijayawada NSH', event: 'Item Bagged' },
        { date: '05 Dec 2026, 10:15', office: 'Vijayawada HO', event: 'Item Booked' }
      ]
    };
  }

  function renderRecentTracked() {
    const ids = getStored(STORAGE_KEYS.recentTrack, ['EE123456789IN', 'RK987654321IN']);
    const el = document.getElementById('recentTrackedList');
    el.innerHTML = ids
      .map((id) => {
        const a = window.LUCKY_DATA.mockArticles[id] || generateFallbackArticle(id);
        return `
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;margin-bottom:8px;" data-quick-open="${escapeHtml(a.id)}">
          <div>
            <div style="font-size:13px;font-weight:800;">${escapeHtml(a.id)}</div>
            <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(a.type)} • ${escapeHtml(a.destination)}</div>
          </div>
          <span class="status-pill ${escapeHtml(a.statusClass)}">${escapeHtml(a.status)}</span>
        </div>`;
      })
      .join('');

    el.querySelectorAll('[data-quick-open]').forEach((card) => {
      card.addEventListener('click', () => {
        showScreen('track');
        trackArticle(card.dataset.quickOpen);
      });
    });
  }

  function trackArticle(rawId) {
    const id = (rawId || '').trim().toUpperCase();
    if (!id || id.length < 6) {
      showToast('Enter a valid Article No. (e.g. EE123456789IN)');
      return;
    }
    document.getElementById('trackInput').value = id;
    const article = window.LUCKY_DATA.mockArticles[id] || generateFallbackArticle(id);

    const list = getStored(STORAGE_KEYS.recentTrack, ['EE123456789IN', 'RK987654321IN']);
    setStored(STORAGE_KEYS.recentTrack, [article.id, ...list.filter((x) => x !== article.id)].slice(0, 5));
    renderRecentTracked();

    const eventsHtml = article.events
      .map(
        (ev, idx) => `
      <div class="timeline-item ${idx === 0 ? 'latest' : ''}">
        <span class="timeline-dot"></span>
        <div class="timeline-event">${escapeHtml(ev.event)}</div>
        <div class="timeline-meta">${escapeHtml(ev.office)} • ${escapeHtml(ev.date)}</div>
      </div>`
      )
      .join('');

    document.getElementById('trackResultContainer').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${escapeHtml(article.id)}</span>
          <span class="status-pill ${escapeHtml(article.statusClass)}">${escapeHtml(article.status)}</span>
        </div>
        <div class="kv-list">
          <div class="kv-row"><span>Service Type</span><strong>${escapeHtml(article.type)}</strong></div>
          <div class="kv-row"><span>Origin</span><strong>${escapeHtml(article.origin)}</strong></div>
          <div class="kv-row"><span>Destination</span><strong>${escapeHtml(article.destination)}</strong></div>
          <div class="kv-row"><span>Booked On</span><strong>${escapeHtml(article.bookedOn)}</strong></div>
          <div class="kv-row"><span>Weight / Tariff</span><strong>${escapeHtml(article.weight)} • ${escapeHtml(article.tariff)}</strong></div>
          <div class="kv-row"><span>ePOD / Delivery</span><strong>${escapeHtml(article.deliveredTo)}</strong></div>
        </div>
        <div style="margin-top:8px;">
          <a href="https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx" target="_blank" rel="noopener" class="btn-outline" style="width:100%;justify-content:center;">Check Live on Official India Post Portal ↗</a>
        </div>
        <div class="section-header" style="margin-bottom:4px;"><span class="section-title" style="font-size:12.5px;">Transit History (Demo)</span></div>
        <div class="timeline">${eventsHtml}</div>
      </div>
    `;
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
          <button type="button" id="printQuoteBtn" class="btn-outline">Print / PDF</button>
          <a href="tel:${escapeHtml(adv.phone)}" class="btn-gold">Call ${escapeHtml(adv.phone)}</a>
          <a href="${escapeHtml(adv.portalUrl)}" target="_blank" rel="noopener" class="btn-outline">Official Portal ↗</a>
        </div>
      </div>
      ${matrixHtml}
    `;

    document.getElementById('printQuoteBtn').addEventListener('click', () => window.print());
  }

  // Compare LIC & Private
  function renderComparison() {
    const list = window.LuckyCalculators.compareInsurers(
      document.getElementById('cmpAge').value,
      document.getElementById('cmpTerm').value,
      document.getElementById('cmpSA').value,
      document.getElementById('cmpLegacyGst').checked
    );
    const fmt = window.LuckyCalculators.formatINR;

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
    trackArticle('EE123456789IN');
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
      trackArticle(document.getElementById('trackInput').value);
    });
    document.querySelectorAll('[data-sample-track]').forEach((btn) => {
      btn.addEventListener('click', () => trackArticle(btn.dataset.sampleTrack));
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
