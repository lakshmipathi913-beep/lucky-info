// Lucky Info — Application Controller

(function () {
  const THEME_KEY = 'lucky_info_theme';
  let currentTheme = localStorage.getItem(THEME_KEY) || 'light';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + tabId));
  }

  // 1. POSB SAVING SCHEMES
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

    if (s.inputMode === 'monthly') amtLabel.textContent = 'Monthly Deposit (₹)';
    else if (s.inputMode === 'annual') amtLabel.textContent = 'Annual Deposit (₹)';
    else amtLabel.textContent = 'Lump Sum Deposit (₹)';

    if (resetAmount) amtInput.value = s.defaultAmount;
    tenInput.value = s.defaultTenure === 9.5833 ? '9.58' : s.defaultTenure;
    tenInput.disabled = s.tenureLocked;

    const fmt = window.LuckyCalculators.formatINR;
    const maxTxt = s.maxJoint
      ? `${fmt(s.maxDeposit)} (Single) / ${fmt(s.maxJoint)} (Joint)`
      : s.maxDeposit
      ? fmt(s.maxDeposit)
      : 'No upper limit';
    document.getElementById('posbLimitsHint').textContent = `Min: ${fmt(s.minDeposit)} • Max: ${maxTxt} • ${s.taxStatus}`;
  }

  function renderPOSBResult() {
    const id = document.getElementById('posbScheme').value;
    const amt = document.getElementById('posbAmount').value;
    const tenure = document.getElementById('posbTenure').value;
    const res = window.LuckyCalculators.calculatePOSB(id, amt, tenure);
    const fmt = window.LuckyCalculators.formatINR;

    const total = Math.max(1, res.maturity);
    const invPct = Math.round((res.invested / total) * 100);
    const warningsHtml = res.warnings.length
      ? `<div class="formula-box" style="border-left-color:#d97706;margin-bottom:12px;"><strong>Limit Notice:</strong> ${res.warnings.map(escapeHtml).join(' ')}</div>`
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
        <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);">
          <span>■ Principal Invested (${invPct}%)</span>
          <span style="color:var(--warning);font-weight:700;">■ Total Interest (${100 - invPct}%)</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-box"><span>Total Invested</span><strong>${fmt(res.invested, 2)}</strong></div>
          <div class="kpi-box"><span>Total Interest</span><strong style="color:var(--success);">${fmt(res.totalInterest, 2)}</strong></div>
          <div class="kpi-box"><span>${res.periodicPayout ? escapeHtml(res.periodicPayout.label) : 'Compounding'}</span><strong>${res.periodicPayout ? fmt(res.periodicPayout.value, 2) : escapeHtml(res.scheme.compounding)}</strong></div>
        </div>
        <div class="formula-box">
          <strong>Exact Formula &amp; Payout Rule:</strong> ${escapeHtml(res.scheme.payoutRule)}<br/>
          <code>${escapeHtml(res.scheme.formulaText)}</code>
        </div>
      </div>
    `;

    const rows = res.schedule
      .map(
        (r) => `
      <tr>
        <td><strong>Year ${escapeHtml(r.year)}</strong></td>
        <td>${fmt(r.deposit, 0)}</td>
        <td style="color:var(--success);font-weight:700;">+${fmt(r.interest, 2)}</td>
        <td><strong>${fmt(r.balance, 2)}</strong></td>
      </tr>`
      )
      .join('');
    document.getElementById('posbScheduleTable').innerHTML = `
      <thead><tr><th>Year</th><th>Deposit</th><th>Interest</th><th>Balance / Principal</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  // Shared helper for PLI / RPLI Target Options
  function populatePlanTargets(plan, age, selectEl, labelEl) {
    let options = [];
    if (plan.modeType === 'maturityAge') {
      labelEl.textContent = 'Maturity Age (Yrs)';
      options = plan.maturityOptions.filter((m) => m >= age + 5);
      if (!options.length) options = [60];
      selectEl.innerHTML = options.map((m) => `<option value="${m}">${m} Years (Term ${m - age}y)</option>`).join('');
      if (options.includes(55)) selectEl.value = '55';
    } else if (plan.modeType === 'ceasingAge') {
      labelEl.textContent = 'Premium Ceasing Age';
      options = plan.ceasingOptions.filter((c) => c >= age + 5);
      if (!options.length) options = [60];
      selectEl.innerHTML = options.map((c) => `<option value="${c}">Cease at ${c} (Pay ${c - age}y, Cover till 80)</option>`).join('');
      if (options.includes(58)) selectEl.value = '58';
    } else {
      labelEl.textContent = 'Policy Term';
      selectEl.innerHTML = plan.termOptions.map((t) => `<option value="${t}">${t} Years</option>`).join('');
    }
  }

  // 2. PLI & RPLI INSURANCE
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
    const targetSel = document.getElementById('insTarget');
    const targetLbl = document.getElementById('insTargetLabel');

    ageInput.min = plan.minAge;
    ageInput.max = plan.maxAge;
    const defaultAge = plan.minAge < 15 ? 10 : 25;
    const age = Math.max(plan.minAge, Math.min(plan.maxAge, Number(ageInput.value) || defaultAge));
    ageInput.value = age;

    saInput.min = plan.minSA;
    saInput.max = plan.maxSA;
    if (Number(saInput.value) > plan.maxSA) saInput.value = plan.maxSA;
    if (Number(saInput.value) < plan.minSA) saInput.value = plan.minSA;

    populatePlanTargets(plan, age, targetSel, targetLbl);
    document.getElementById('insPlanSummary').textContent = plan.summary;
  }

  function renderInsuranceResult() {
    const planId = document.getElementById('insPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const targetVal = Number(document.getElementById('insTarget').value);
    const res = window.LuckyCalculators.calculateInsurance({
      planId,
      sumAssured: document.getElementById('insSA').value,
      age: document.getElementById('insAge').value,
      targetAge: plan.modeType !== 'fixedTerm' ? targetVal : undefined,
      fixedTerm: plan.modeType === 'fixedTerm' ? targetVal : undefined,
      frequency: document.getElementById('insFreq').value,
      includeLegacyGst: document.getElementById('insLegacyGst').checked
    });

    const fmt = window.LuckyCalculators.formatINR;
    const exactBadge = res.isExactTable
      ? '<span class="badge badge-green">Exact Verified India Post Table Rate</span>'
      : '<span class="badge badge-blue">Calibrated India Post Actuarial Rate</span>';

    const survivalHtml = res.survivalBenefits.length
      ? `
      <div class="card">
        <div class="card-header"><span class="card-title">Money-Back Survival Payout Schedule</span><span class="badge badge-gold">Periodic Cash</span></div>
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

    const advancePctLabel = res.advanceRebateRate > 0 ? (res.advanceRebateRate * 100).toFixed(res.advanceRebateRate === 0.005 ? 1 : 0) : '0';

    document.getElementById('insResultContainer').innerHTML = `
      <div class="hero-result">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <span class="hero-result-label">${escapeHtml(res.plan.name)} (${escapeHtml(res.freqLabel)} Payable)</span>
          ${exactBadge}
        </div>
        <div class="hero-result-value">${fmt(res.modalPayableYear1)} <span style="font-size:13px;font-weight:700;color:var(--text-secondary);">/ ${escapeHtml(res.freqLabel)}</span></div>
        <div class="kpi-grid">
          <div class="kpi-box"><span>Total Premium Paid</span><strong>${fmt(res.totalPremiumPaid)}</strong></div>
          <div class="kpi-box"><span>Accrued Bonus (₹${res.plan.bonusPer1000}/1k)</span><strong style="color:var(--success);">${fmt(res.totalBonus)}</strong></div>
          <div class="kpi-box"><span>Est. Maturity Payout</span><strong style="color:var(--red-700);">${fmt(res.totalMaturityBenefit)}</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><span class="card-title">Exact Premium, Rebate, Medical &amp; Bonus Breakdown</span></div>
        <div class="kv-list">
          <div class="kv-row"><span>Entry Age / Maturity Age</span><strong>${res.age} yrs → ${res.maturityAge} yrs (${res.term}y cover, ${res.payingTerm}y pay)</strong></div>
          <div class="kv-row"><span>Sum Assured</span><strong>${fmt(res.sumAssured)}</strong></div>
          <div class="kv-row"><span>Medical Requirement (PDF Rule)</span><strong>${escapeHtml(res.medicalStatus)}</strong></div>
          <div class="kv-row"><span>Tabular Monthly Rate (per ₹5,000 SA)</span><strong>₹${res.ratePer5000}</strong></div>
          <div class="kv-row"><span>Gross Monthly Premium</span><strong>${fmt(res.grossMonthly, 2)}</strong></div>
          <div class="kv-row"><span>Sum Assured Rebate (₹1 / ₹20,000 SA/mo)</span><strong style="color:var(--success);">- ${fmt(res.saRebateMonthly)}/mo</strong></div>
          <div class="kv-row"><span>Advance Mode Rebate (${advancePctLabel}%)</span><strong style="color:var(--success);">- ${fmt(res.advanceRebateAmount)}</strong></div>
          <div class="kv-row"><span>GST (Individual Life Insurance)</span><strong>${res.gstYear1 > 0 ? fmt(res.gstYear1) + ' (Yr1) / ' + fmt(res.gstRenewal) + ' (Ren)' : '₹0 (0% Exempt Sep 2025+)'}</strong></div>
          <div class="kv-row"><span>Annual Bonus Addition</span><strong>${fmt(res.annualBonus)} / yr</strong></div>
          <div class="kv-row"><span>Terminal Bonus (Term ≥ 20y)</span><strong>${fmt(res.terminalBonus)}</strong></div>
          <div class="kv-row"><span>Loan / Surrender Eligibility</span><strong>${res.plan.loanYears ? 'Loan after ' + res.plan.loanYears + 'y • Surrender after ' + res.plan.surrenderYears + 'y' : 'Not Available on AEA / Children'}</strong></div>
          <div class="kv-row"><span>Net Maturity Gain (Tax-Free 10(10D))</span><strong style="color:var(--success);">+${fmt(res.netGain)}</strong></div>
        </div>
      </div>
      ${survivalHtml}
    `;
  }

  // 3. LIVE QUOTE GENERATOR
  function syncQuoteTargets() {
    const planId = document.getElementById('qPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const dobAge = window.LuckyCalculators.ageNextBirthday(document.getElementById('qDob').value) || 28;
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
    const dobStr = document.getElementById('qDob').value;
    const rawAge = window.LuckyCalculators.ageNextBirthday(dobStr) || 28;
    const mobileOrPin = document.getElementById('qMobile').value.trim() || '—';
    const planId = document.getElementById('qPlan').value;
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    const clampedAge = Math.max(plan.minAge, Math.min(plan.maxAge, rawAge));
    const targetVal = Number(document.getElementById('qTarget').value);

    const res = window.LuckyCalculators.calculateInsurance({
      planId,
      sumAssured: document.getElementById('qSA').value,
      age: clampedAge,
      targetAge: plan.modeType !== 'fixedTerm' ? targetVal : undefined,
      fixedTerm: plan.modeType === 'fixedTerm' ? targetVal : undefined,
      frequency: document.getElementById('qFreq').value,
      includeLegacyGst: false
    });

    const fmt = window.LuckyCalculators.formatINR;
    const adv = window.LUCKY_DATA.contactAdvisor;
    const quoteRef = 'LIQ-' + String(Date.now()).slice(-6);
    const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const ageNote = rawAge !== clampedAge ? ` (adjusted from ${rawAge} to plan range ${plan.minAge}–${plan.maxAge})` : '';

    document.getElementById('quotePreviewContainer').innerHTML = `
      <div class="card" id="printableQuoteCard">
        <div class="card-header">
          <div>
            <span class="card-title">Official-Style Live Quote • ${escapeHtml(quoteRef)}</span>
            <div style="font-size:11px;color:var(--text-muted);">Generated on ${escapeHtml(todayStr)} • Valid for India Post ${escapeHtml(res.plan.category)}</div>
          </div>
          <span class="badge badge-green">0% GST</span>
        </div>

        <div class="hero-result" style="margin-bottom:12px;">
          <div class="hero-result-label">${escapeHtml(res.plan.name)} — ${escapeHtml(res.freqLabel)} Installment</div>
          <div class="hero-result-value">${fmt(res.modalPayableYear1)}</div>
          <div class="kpi-grid">
            <div class="kpi-box"><span>Sum Assured</span><strong>${fmt(res.sumAssured)}</strong></div>
            <div class="kpi-box"><span>Accrued Bonus (₹${res.plan.bonusPer1000}/1k)</span><strong style="color:var(--success);">${fmt(res.totalBonus)}</strong></div>
            <div class="kpi-box"><span>Est. Maturity Value</span><strong style="color:var(--red-700);">${fmt(res.totalMaturityBenefit)}</strong></div>
          </div>
        </div>

        <div class="kv-list">
          <div class="kv-row"><span>Proposer Name</span><strong>${escapeHtml(name)}</strong></div>
          <div class="kv-row"><span>Age Next Birthday</span><strong>${res.age} yrs${escapeHtml(ageNote)}</strong></div>
          <div class="kv-row"><span>Mobile / PIN</span><strong>${escapeHtml(mobileOrPin)}</strong></div>
          <div class="kv-row"><span>Policy Term / Paying Term</span><strong>${res.term} yrs cover / ${res.payingTerm} yrs pay (Maturity Age ${res.maturityAge})</strong></div>
          <div class="kv-row"><span>Medical Eligibility</span><strong>${escapeHtml(res.medicalStatus)}</strong></div>
          <div class="kv-row"><span>Total Premium Outgo</span><strong>${fmt(res.totalPremiumPaid)}</strong></div>
          <div class="kv-row"><span>Terminal Bonus</span><strong>${fmt(res.terminalBonus)}</strong></div>
          <div class="kv-row"><span>Tax Benefit</span><strong>Sec 80C Premium Deduction &amp; Sec 10(10D) Maturity</strong></div>
        </div>

        <div class="formula-box" style="margin-top:12px;">
          <strong>Post Office Contact for Proposal / Policy Assistance:</strong><br/>
          <strong>${escapeHtml(adv.name)}</strong>, ${escapeHtml(adv.designation)}, ${escapeHtml(adv.office)} • Cell: <strong>${escapeHtml(adv.phone)}</strong>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;" class="no-print">
          <button type="button" id="printQuoteBtn" class="btn-outline">Print / Save PDF</button>
          <a href="tel:${escapeHtml(adv.phone)}" class="btn-gold">Call ${escapeHtml(adv.phone)}</a>
          <a href="${escapeHtml(adv.portalUrl)}" target="_blank" rel="noopener" class="btn-outline">Open Official Portal ↗</a>
        </div>
      </div>
    `;

    document.getElementById('printQuoteBtn').addEventListener('click', () => window.print());
  }

  // 4. INSURER COMPARISON
  function renderComparison() {
    const age = document.getElementById('cmpAge').value;
    const term = document.getElementById('cmpTerm').value;
    const sa = document.getElementById('cmpSA').value;
    const legacyGst = document.getElementById('cmpLegacyGst').checked;
    const list = window.LuckyCalculators.compareInsurers(age, term, sa, legacyGst);
    const fmt = window.LuckyCalculators.formatINR;

    const bestIrr = list.slice().sort((a, b) => b.irr - a.irr)[0];
    const lowestPrem = list.slice().sort((a, b) => a.annualPremium - b.annualPremium)[0];
    const highestBonus = list.slice().sort((a, b) => b.bonusRate - a.bonusRate)[0];

    document.getElementById('compareHighlights').innerHTML = `
      <div class="kpi-box"><span>Lowest Annual Premium</span><strong style="color:var(--success);">${escapeHtml(lowestPrem.insurer)} (${fmt(lowestPrem.annualPremium)}/yr)</strong></div>
      <div class="kpi-box"><span>Highest Bonus Rate</span><strong style="color:var(--red-700);">${escapeHtml(highestBonus.insurer)} (₹${highestBonus.bonusRate}/1k)</strong></div>
      <div class="kpi-box"><span>Best Est. Net Yield (IRR)</span><strong style="color:var(--info);">${escapeHtml(bestIrr.insurer)} (${bestIrr.irr.toFixed(2)}% p.a.)</strong></div>
    `;

    const rows = list
      .sort((a, b) => b.irr - a.irr)
      .map(
        (r) => `
      <tr class="${r.id.startsWith('pli') ? 'highlight-row' : ''}">
        <td><strong>${escapeHtml(r.insurer)}</strong><br/><span style="font-size:11px;color:var(--text-muted);">${escapeHtml(r.plan)}</span></td>
        <td>${escapeHtml(r.sector)}</td>
        <td><strong>${fmt(r.annualPremium)}</strong><br/><span style="font-size:10.5px;color:var(--text-muted);">~${fmt(r.monthlyApprox)}/mo (${r.payingYears}y pay)</span></td>
        <td>${fmt(r.totalPaid)}</td>
        <td><strong>₹${r.bonusRate}</strong>/1k</td>
        <td><strong>${fmt(r.maturity)}</strong></td>
        <td><span class="badge ${r.irr >= 5 ? 'badge-green' : 'badge-blue'}">${r.irr.toFixed(2)}%</span></td>
        <td>${escapeHtml(r.csr)}</td>
        <td style="white-space:normal;min-width:160px;font-size:11px;">${escapeHtml(r.eligibility)} • Max ${escapeHtml(r.maxSA)}</td>
      </tr>`
      )
      .join('');

    document.getElementById('compareTable').innerHTML = `
      <thead><tr><th>Insurer &amp; Plan</th><th>Sector</th><th>Annual Premium</th><th>Total Paid</th><th>Bonus Rate</th><th>Est. Maturity</th><th>Est. IRR</th><th>CSR (IRDAI)</th><th>Eligibility &amp; Cap</th></tr></thead>
      <tbody>${rows}</tbody>`;
  }

  // 5. CITIZEN CHARTER & PORTAL INFO
  function renderCharterSection() {
    const charterRows = window.LUCKY_DATA.citizenCharter
      .map(
        (c) => `
      <tr>
        <td><strong>${c.sl}</strong></td>
        <td style="white-space:normal;min-width:190px;"><strong>${escapeHtml(c.work)}</strong></td>
        <td style="white-space:normal;min-width:210px;">${escapeHtml(c.desc)}</td>
        <td><span class="badge badge-red">${escapeHtml(c.days)}</span></td>
      </tr>`
      )
      .join('');
    document.getElementById('charterTable').innerHTML = `
      <thead><tr><th>Sl. No.</th><th>Nature of Work</th><th>Qualifying Description</th><th>Service Standard</th></tr></thead>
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

  function init() {
    applyTheme(currentTheme);

    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.addEventListener('click', () => switchTab(b.dataset.tab));
    });

    document.getElementById('themeBtn').addEventListener('click', () => {
      applyTheme(currentTheme === 'light' ? 'dark' : 'light');
    });

    const modal = document.getElementById('formulasModal');
    document.getElementById('formulasBtn').addEventListener('click', () => modal.classList.add('open'));
    document.getElementById('closeFormulasBtn').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

    // POSB
    renderAllPosbRatesTable();
    syncPosbDefaults(true);
    renderPOSBResult();
    document.getElementById('posbScheme').addEventListener('change', () => { syncPosbDefaults(true); renderPOSBResult(); });
    document.getElementById('posbForm').addEventListener('submit', (e) => { e.preventDefault(); renderPOSBResult(); });

    // PLI / RPLI
    renderBonusRatesTable();
    syncInsPlanControls();
    renderInsuranceResult();
    document.getElementById('insPlan').addEventListener('change', () => { syncInsPlanControls(); renderInsuranceResult(); });
    document.getElementById('insAge').addEventListener('change', () => { syncInsPlanControls(); renderInsuranceResult(); });
    document.getElementById('insLegacyGst').addEventListener('change', renderInsuranceResult);
    document.getElementById('insForm').addEventListener('submit', (e) => { e.preventDefault(); renderInsuranceResult(); });

    // Live Quote
    syncQuoteTargets();
    renderLiveQuote();
    document.getElementById('qPlan').addEventListener('change', () => { syncQuoteTargets(); renderLiveQuote(); });
    document.getElementById('qDob').addEventListener('change', () => { syncQuoteTargets(); renderLiveQuote(); });
    document.getElementById('quoteForm').addEventListener('submit', (e) => { e.preventDefault(); renderLiveQuote(); });

    // Compare
    renderComparison();
    document.getElementById('cmpLegacyGst').addEventListener('change', renderComparison);
    document.getElementById('compareForm').addEventListener('submit', (e) => { e.preventDefault(); renderComparison(); });

    // Citizen Charter & Portal Info
    renderCharterSection();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
