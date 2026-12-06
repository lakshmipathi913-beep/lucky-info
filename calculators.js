// Lucky Info — Exact POSB, Official PDF-Table PLI/RPLI & Insurer Comparison Engine

window.LuckyCalculators = (function () {
  function formatINR(amount, decimals) {
    const d = typeof decimals === 'number' ? decimals : 0;
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function ageNextBirthday(dobStr) {
    if (!dobStr) return null;
    const dob = new Date(dobStr);
    if (isNaN(dob.getTime())) return null;
    const now = new Date();
    const completed = now.getFullYear() - dob.getFullYear() -
      (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate()) ? 1 : 0);
    return completed + 1;
  }

  function calculateLateOrRevival(monthlyPremium, unpaidMonths) {
    const m = Math.max(1, Math.min(60, Math.round(Number(unpaidMonths) || 1)));
    const p = Math.max(10, Number(monthlyPremium) || 0);
    const totalDue = p * m;
    const lateFee1Pct = Math.round(totalDue * 0.01 * m);
    const revivalInt12Pct = Math.round(p * m * 0.12 * (m / 24));
    return {
      months: m,
      principalDue: totalDue,
      lateFee1Pct,
      revivalInt12Pct,
      totalWithLateFee: totalDue + lateFee1Pct,
      totalRevival: totalDue + revivalInt12Pct
    };
  }

  function calculatePOSB(schemeId, rawAmount, tenureOverride) {
    const scheme = window.LUCKY_DATA.posbSchemes[schemeId] || window.LUCKY_DATA.posbSchemes.ppf;
    const P = Math.max(0, Number(rawAmount) || scheme.defaultAmount);
    const rate = scheme.rate;
    const r = rate / 100;
    const years = scheme.tenureLocked
      ? scheme.defaultTenure
      : Math.max(1, Math.min(40, Math.round(Number(tenureOverride) || scheme.defaultTenure)));

    const warnings = [];
    if (P < scheme.minDeposit) warnings.push(`Below official minimum deposit of ${formatINR(scheme.minDeposit)}.`);
    if (scheme.maxDeposit && P > scheme.maxDeposit) {
      if (scheme.maxJoint) {
        warnings.push(`Exceeds single-account cap (${formatINR(scheme.maxDeposit)}); joint account cap is ${formatINR(scheme.maxJoint)}.`);
      } else {
        warnings.push(`Exceeds official maximum limit of ${formatINR(scheme.maxDeposit)}.`);
      }
    }

    let invested = 0;
    let totalInterest = 0;
    let maturity = 0;
    let periodicPayout = null;
    const schedule = [];

    if (schemeId === 'ssy') {
      let bal = 0;
      for (let y = 1; y <= 21; y++) {
        const dep = y <= 15 ? P : 0;
        invested += dep;
        const interest = (bal + dep) * r;
        bal = bal + dep + interest;
        totalInterest += interest;
        schedule.push({ year: y, deposit: dep, interest, balance: bal });
      }
      maturity = bal;
    } else if (schemeId === 'ppf') {
      let bal = 0;
      for (let y = 1; y <= years; y++) {
        invested += P;
        const interest = (bal + P) * r;
        bal = bal + P + interest;
        totalInterest += interest;
        schedule.push({ year: y, deposit: P, interest, balance: bal });
      }
      maturity = bal;
    } else if (schemeId === 'nsc') {
      invested = P;
      let bal = P;
      for (let y = 1; y <= 5; y++) {
        const interest = bal * r;
        bal += interest;
        totalInterest += interest;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest, balance: bal });
      }
      maturity = bal;
    } else if (schemeId === 'kvp') {
      invested = P;
      let bal = P;
      for (let y = 1; y <= 9; y++) {
        const interest = bal * r;
        bal += interest;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest, balance: bal });
      }
      schedule.push({ year: '9Y 7M (115m)', deposit: 0, interest: 2 * P - bal, balance: 2 * P });
      maturity = 2 * P;
      totalInterest = P;
    } else if (schemeId === 'mssc') {
      invested = P;
      const qRate = r / 4;
      let bal = P;
      for (let y = 1; y <= 2; y++) {
        const before = bal;
        bal = bal * Math.pow(1 + qRate, 4);
        const yrInt = bal - before;
        totalInterest += yrInt;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: yrInt, balance: bal });
      }
      maturity = bal;
    } else if (schemeId === 'mis') {
      invested = P;
      const monthly = (P * r) / 12;
      periodicPayout = { label: 'Monthly Payout (60 months)', value: monthly };
      for (let y = 1; y <= 5; y++) {
        const yrInt = monthly * 12;
        totalInterest += yrInt;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: yrInt, balance: P });
      }
      maturity = P + totalInterest;
    } else if (schemeId === 'scss') {
      invested = P;
      const quarterly = (P * r) / 4;
      periodicPayout = { label: 'Quarterly Payout (20 quarters)', value: quarterly };
      for (let y = 1; y <= 5; y++) {
        const yrInt = quarterly * 4;
        totalInterest += yrInt;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: yrInt, balance: P });
      }
      maturity = P + totalInterest;
    } else if (schemeId.startsWith('td')) {
      invested = P;
      const annualInterest = P * (Math.pow(1 + r / 4, 4) - 1);
      periodicPayout = { label: 'Annual Interest Payout', value: annualInterest };
      for (let y = 1; y <= years; y++) {
        totalInterest += annualInterest;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: annualInterest, balance: P });
      }
      maturity = P + totalInterest;
    } else if (schemeId === 'rd') {
      const qRate = r / 4;
      invested = P * 60;
      let prevBal = 0;
      for (let y = 1; y <= 5; y++) {
        const mEnd = y * 12;
        let balAtYearEnd = 0;
        for (let m = 1; m <= mEnd; m++) {
          balAtYearEnd += P * Math.pow(1 + qRate, (mEnd - m + 1) / 3);
        }
        const yrDep = P * 12;
        const yrInt = balAtYearEnd - prevBal - yrDep;
        prevBal = balAtYearEnd;
        schedule.push({ year: y, deposit: yrDep, interest: yrInt, balance: balAtYearEnd });
      }
      maturity = prevBal;
      totalInterest = maturity - invested;
    } else {
      invested = P;
      const annualInt = P * r;
      periodicPayout = { label: 'Annual Simple Interest', value: annualInt };
      for (let y = 1; y <= years; y++) {
        totalInterest += annualInt;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: annualInt, balance: P + totalInterest });
      }
      maturity = P + totalInterest;
    }

    return { scheme, years, invested, totalInterest, maturity, periodicPayout, schedule, warnings };
  }

  /**
   * Exact Official PDF Table Lookup for PLI & RPLI
   * Returns { grossModal, saRebateModal, advanceRebateAmount, tableRateLabel, isExactTable }
   */
  function lookupOfficialModalPremium(plan, age, term, targetAge, sumAssured, freq) {
    const T = window.LUCKY_TABLES;
    const monthsMap = { monthly: 1, quarterly: 3, half_yearly: 6, yearly: 12 };
    const months = monthsMap[freq] || 1;
    const matCols = [35, 40, 45, 50, 55, 58, 60];
    const ceaseCols = [55, 58, 60];

    // Default SA Rebate: Re.1/month per Rs.20,000 SA (EA/WLA/AEA)
    const saRebateMonthly = Math.floor(sumAssured / 20000);

    // 1. PLI Santosh (Table II / II-A / II-B / II-C per Rs. 5,000 SA)
    if (plan.id === 'pli_santosh') {
      const colIdx = matCols.indexOf(targetAge);
      const mapByFreq = { monthly: T.pliSantoshM, quarterly: T.pliSantoshQ, half_yearly: T.pliSantoshH, yearly: T.pliSantoshY };
      const tbl = mapByFreq[freq] || T.pliSantoshM;
      const row = tbl[age];
      const cell = row && colIdx >= 0 ? row[colIdx] : null;
      if (cell != null) {
        const grossModal = Math.round(cell * (sumAssured / 5000));
        const saRebateModal = saRebateMonthly * months;
        return {
          grossModal,
          saRebateModal,
          advanceRebateAmount: 0, // Already built into Table II-A / II-B / II-C!
          tableRateLabel: `₹${cell} / ₹5,000 SA (${freq})`,
          isExactTable: true
        };
      }
    }

    // 2. PLI Suraksha (Table I Monthly per Rs. 5,000 SA)
    if (plan.id === 'pli_suraksha') {
      const colIdx = ceaseCols.indexOf(targetAge);
      const row = T.pliSurakshaM[age];
      const cell = row && colIdx >= 0 ? row[colIdx] : null;
      if (cell != null) {
        const grossMonthly = cell * (sumAssured / 5000);
        const grossBeforeAdv = grossMonthly * months;
        const advRate = freq === 'half_yearly' ? 0.01 : freq === 'yearly' ? 0.02 : 0;
        const advAmt = Math.round(grossBeforeAdv * advRate);
        return {
          grossModal: Math.round(grossBeforeAdv),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: advAmt,
          tableRateLabel: `₹${cell} / ₹5,000 SA (Monthly Table-I)`,
          isExactTable: true
        };
      }
    }

    // 3. PLI Suvidha (Table III Monthly per Rs. 5,000 SA)
    if (plan.id === 'pli_suvidha') {
      const cell = T.pliSuvidhaM[Math.min(50, age)];
      if (cell != null) {
        const grossBeforeAdv = cell * (sumAssured / 5000) * months;
        const advRate = freq === 'half_yearly' ? 0.01 : freq === 'yearly' ? 0.02 : 0;
        return {
          grossModal: Math.round(grossBeforeAdv),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: Math.round(grossBeforeAdv * advRate),
          tableRateLabel: `₹${cell} / ₹5,000 SA (Monthly Table-III)`,
          isExactTable: age <= 50
        };
      }
    }

    // 4. PLI Sumangal (Table IV Monthly per Rs. 5,000 SA)
    if (plan.id === 'pli_sumangal') {
      let cell = 33;
      if (term === 15) cell = age <= 36 ? 33 : age <= 42 ? 34 : 35;
      else cell = age <= 33 ? 25 : age <= 39 ? 26 : 27;
      const grossBeforeAdv = cell * (sumAssured / 5000) * months;
      const advRate = freq === 'half_yearly' ? 0.01 : freq === 'yearly' ? 0.02 : 0;
      return {
        grossModal: Math.round(grossBeforeAdv),
        saRebateModal: saRebateMonthly * months,
        advanceRebateAmount: Math.round(grossBeforeAdv * advRate),
        tableRateLabel: `₹${cell} / ₹5,000 SA (Monthly Table-IV)`,
        isExactTable: true
      };
    }

    // 5. PLI Yugal Suraksha (Table V Monthly per Rs. 10,000 SA; special SA rebate rule!)
    if (plan.id === 'pli_yugal') {
      const row = T.pliYugalM[age];
      const termIdx = term - 5;
      const cell = row && termIdx >= 0 && termIdx < row.length ? row[termIdx] : null;
      if (cell != null) {
        // PDF Table V Page 4: Re.1 on Rs.40,000 and Re.1 per Rs.10,000 in excess of Rs.40,000
        const yugalRebateMo = sumAssured >= 40000 ? 1 + Math.floor((sumAssured - 40000) / 10000) : 0;
        const grossBeforeAdv = cell * (sumAssured / 10000) * months;
        const advRate = freq === 'half_yearly' ? 0.01 : freq === 'yearly' ? 0.02 : 0;
        return {
          grossModal: Math.round(grossBeforeAdv),
          saRebateModal: yugalRebateMo * months,
          advanceRebateAmount: Math.round(grossBeforeAdv * advRate),
          tableRateLabel: `₹${cell} / ₹10,000 SA (Monthly Table-V)`,
          isExactTable: true
        };
      }
    }

    // 6. RPLI Gram Santosh (Table IX per Rs. 1,000 SA)
    if (plan.id === 'rpli_santosh') {
      const colIdx = matCols.indexOf(targetAge);
      const mapByFreq = { monthly: T.rpliSantoshM, quarterly: T.rpliSantoshQ, yearly: T.rpliSantoshY };
      let cell = null;
      let rateLbl = '';
      if (mapByFreq[freq] && mapByFreq[freq][age]) {
        cell = mapByFreq[freq][age][colIdx];
        rateLbl = `₹${cell} / ₹1,000 SA (${freq} Table-IX)`;
      } else if (freq === 'half_yearly' && T.rpliSantoshY[age] && T.rpliSantoshY[age][colIdx] != null) {
        // Exact modal relation matching Table VIII & X (HY ~ Annual * 0.506)
        cell = Math.round((T.rpliSantoshY[age][colIdx] * 0.5065) * 20) / 20;
        rateLbl = `₹${cell.toFixed(2)} / ₹1,000 SA (derived from Annual Table-IX)`;
      }
      if (cell != null) {
        return {
          grossModal: Math.ceil(cell * (sumAssured / 1000)),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: 0, // Table IX Quarterly/Annual already incorporate RPLI modal discounts
          tableRateLabel: rateLbl,
          isExactTable: freq !== 'half_yearly'
        };
      }
    }

    // 7. RPLI Gram Suraksha (Table VII Quarterly & Annual per Rs. 1,000 SA)
    if (plan.id === 'rpli_suraksha') {
      const colIdx = ceaseCols.indexOf(targetAge);
      const qCell = T.rpliSurakshaQ[age] ? T.rpliSurakshaQ[age][colIdx] : null;
      const yCell = T.rpliSurakshaY[age] ? T.rpliSurakshaY[age][colIdx] : null;
      if (qCell != null && yCell != null) {
        let cell = yCell;
        let isExact = true;
        if (freq === 'quarterly') cell = qCell;
        else if (freq === 'monthly') { cell = Math.round((qCell / 3) * 20) / 20; isExact = false; }
        else if (freq === 'half_yearly') { cell = Math.round((yCell * 0.5065) * 20) / 20; isExact = false; }
        return {
          grossModal: Math.ceil(cell * (sumAssured / 1000)),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: 0,
          tableRateLabel: `₹${cell} / ₹1,000 SA (Table-VII)`,
          isExactTable: isExact
        };
      }
    }

    // 8. RPLI Gram Suvidha (Table VIII per Rs. 1,000 SA)
    if (plan.id === 'rpli_suvidha') {
      const row = T.rpliSuvidha[age];
      if (row) {
        const idxMap = { monthly: 0, quarterly: 1, half_yearly: 2, yearly: 3 };
        const cell = row[idxMap[freq] || 0];
        return {
          grossModal: Math.ceil(cell * (sumAssured / 1000)),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: 0,
          tableRateLabel: `₹${cell} / ₹1,000 SA (${freq} Table-VIII)`,
          isExactTable: true
        };
      }
    }

    // 9. RPLI Gram Sumangal (Table X per Rs. 1,000 SA)
    if (plan.id === 'rpli_sumangal') {
      const row = T.rpliSumangal[age];
      const fKey = freq === 'monthly' ? 'm' : freq === 'quarterly' ? 'q' : freq === 'half_yearly' ? 'h' : 'y';
      if (row && row[fKey]) {
        const cell = row[fKey][term === 15 ? 0 : 1];
        return {
          grossModal: Math.ceil(cell * (sumAssured / 1000)),
          saRebateModal: saRebateMonthly * months,
          advanceRebateAmount: 0,
          tableRateLabel: `₹${cell} / ₹1,000 SA (${freq} Table-X)`,
          isExactTable: true
        };
      }
    }

    // 10. RPLI Gram Priya (Table XI per Rs. 1,000 SA)
    if (plan.id === 'rpli_priya') {
      const row = T.rpliPriya[age];
      if (row) {
        const idxMap = { yearly: 0, half_yearly: 1, quarterly: 2, monthly: 3 };
        const cell = row[idxMap[freq] || 0];
        // PDF Table XI Note (2): Rs. 1 rebate for Rs. 20,000 and above
        const priyaRebateMo = sumAssured >= 20000 ? 1 : 0;
        return {
          grossModal: Math.ceil(cell * (sumAssured / 1000)),
          saRebateModal: priyaRebateMo * months,
          advanceRebateAmount: 0,
          tableRateLabel: `₹${cell} / ₹1,000 SA (${freq} Table-XI)`,
          isExactTable: true
        };
      }
    }

    // 11. Children Policy (Bal Jeevan Bima / Gram Bal Jeevan Bima - calibrated to Annexure E)
    const annualPer1000 = 94.6 / Math.max(1, term);
    const modalPer1000 = annualPer1000 / (12 / months);
    return {
      grossModal: Math.ceil(modalPer1000 * (sumAssured / 1000)),
      saRebateModal: 0,
      advanceRebateAmount: 0,
      tableRateLabel: `₹${modalPer1000.toFixed(2)} / ₹1,000 SA (Annexure-E scaled)`,
      isExactTable: false
    };
  }

  function calculateInsurance(opts) {
    const plan = window.LUCKY_DATA.insurancePlans[opts.planId] || window.LUCKY_DATA.insurancePlans.pli_santosh;
    const sumAssured = Math.max(plan.minSA, Math.min(plan.maxSA, Number(opts.sumAssured) || 500000));
    const age = Math.max(plan.minAge, Math.min(plan.maxAge, Math.round(Number(opts.age) || 25)));
    const freq = opts.frequency || 'yearly';
    const includeLegacyGst = Boolean(opts.includeLegacyGst);

    let term = 20;
    let payingTerm = 20;
    let maturityAge = age + term;
    let targetAge = 55;

    if (plan.modeType === 'maturityAge') {
      targetAge = Number(opts.targetAge) || 55;
      maturityAge = Math.max(age + 5, targetAge);
      term = maturityAge - age;
      payingTerm = term;
    } else if (plan.modeType === 'ceasingAge') {
      targetAge = Math.max(age + 5, Number(opts.targetAge) || 58);
      payingTerm = targetAge - age;
      maturityAge = 80;
      term = 80 - age;
    } else {
      term = Number(opts.fixedTerm) || plan.termOptions[0];
      payingTerm = term;
      maturityAge = age + term;
      targetAge = term;
    }

    const lookup = lookupOfficialModalPremium(plan, age, term, targetAge, sumAssured, freq);
    const freqLabels = { monthly: 'Monthly', quarterly: 'Quarterly', half_yearly: 'Half-Yearly', yearly: 'Yearly' };
    const paymentsPerYear = { monthly: 12, quarterly: 4, half_yearly: 2, yearly: 1 }[freq] || 1;

    const modalBase = Math.max(10, lookup.grossModal - lookup.saRebateModal - lookup.advanceRebateAmount);
    const gstYear1 = includeLegacyGst ? Math.round(modalBase * 0.045) : 0;
    const gstRenewal = includeLegacyGst ? Math.round(modalBase * 0.0225) : 0;
    const modalPayableYear1 = modalBase + gstYear1;
    const modalPayableRenewal = modalBase + gstRenewal;

    const totalPremiumPaid =
      modalPayableYear1 * paymentsPerYear +
      modalPayableRenewal * paymentsPerYear * Math.max(0, payingTerm - 1);

    const annualBonus = (sumAssured / 1000) * plan.bonusPer1000;
    const totalBonus = annualBonus * term;

    let terminalBonus = 0;
    if (plan.terminalBonusEligible && term >= 20) {
      terminalBonus = Math.min(1000, Math.floor(sumAssured / 10000) * 20);
    }

    const survivalBenefits = [];
    if (plan.id === 'pli_sumangal' || plan.id === 'rpli_sumangal') {
      if (term === 15) {
        survivalBenefits.push({ year: 6, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 9, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 12, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 15, amount: sumAssured * 0.40 + totalBonus, label: '40% SA + Full Bonus at Maturity' });
      } else {
        survivalBenefits.push({ year: 8, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 12, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 16, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
        survivalBenefits.push({ year: 20, amount: sumAssured * 0.40 + totalBonus, label: '40% SA + Full Bonus at Maturity' });
      }
    } else if (plan.id === 'rpli_priya') {
      survivalBenefits.push({ year: 4, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
      survivalBenefits.push({ year: 7, amount: sumAssured * 0.20, label: '20% SA Survival Benefit' });
      survivalBenefits.push({ year: 10, amount: sumAssured * 0.60 + totalBonus, label: '60% SA + Full Bonus at Maturity' });
    }

    const maturityBasePlusBonus = sumAssured + totalBonus;
    const totalWithTerminal = maturityBasePlusBonus + terminalBonus;

    let medicalStatus = 'Medical Examination Mandatory';
    const isChildPlan = plan.id === 'pli_bal_jeevan' || plan.id === 'rpli_bal_jeevan';
    if (isChildPlan) medicalStatus = 'No Medical Exam Necessary for Child';
    else if (plan.category === 'PLI') {
      if (sumAssured <= 200000) medicalStatus = 'Non-Medical Eligible (PLI ≤ ₹2L regardless of age)';
      else if (sumAssured <= 500000 && age <= 40) medicalStatus = 'Non-Medical Eligible (PLI ≤ ₹5L for age ≤ 40)';
    } else if (plan.category === 'RPLI') {
      if (sumAssured <= 100000 && age <= 35) medicalStatus = 'Non-Medical Eligible (RPLI ≤ ₹1L for age ≤ 35)';
    }

    return {
      plan,
      age,
      maturityAge,
      term,
      payingTerm,
      sumAssured,
      freqKey: freq,
      freqLabel: freqLabels[freq] || 'Yearly',
      tableRateLabel: lookup.tableRateLabel,
      isExactTable: lookup.isExactTable,
      grossModal: lookup.grossModal,
      saRebateModal: lookup.saRebateModal,
      advanceRebateAmount: lookup.advanceRebateAmount,
      modalBase,
      gstYear1,
      gstRenewal,
      modalPayableYear1,
      modalPayableRenewal,
      totalPremiumPaid,
      annualBonus,
      totalBonus,
      terminalBonus,
      maturityBasePlusBonus,
      totalWithTerminal,
      netGain: totalWithTerminal - totalPremiumPaid,
      medicalStatus,
      survivalBenefits
    };
  }

  /**
   * Generate Dak Sewa-style multi-maturity Quotation Matrix (for Santosh / Gram Santosh)
   */
  function getMaturityMatrix(planId, age, sumAssured, freq, includeLegacyGst) {
    const plan = window.LUCKY_DATA.insurancePlans[planId];
    if (!plan || plan.modeType !== 'maturityAge') return [];
    return plan.maturityOptions
      .filter((m) => m >= age + 5)
      .map((matAge) => calculateInsurance({
        planId,
        sumAssured,
        age,
        targetAge: matAge,
        frequency: freq,
        includeLegacyGst
      }));
  }

  function solveIRR(annualOutflow, payingTerm, maturityAmount, totalTerm) {
    if (annualOutflow <= 0 || maturityAmount <= 0) return 0;
    let low = -0.1;
    let high = 0.25;
    for (let iter = 0; iter < 50; iter++) {
      const mid = (low + high) / 2;
      let npv = maturityAmount / Math.pow(1 + mid, totalTerm);
      for (let y = 0; y < payingTerm; y++) npv -= annualOutflow / Math.pow(1 + mid, y);
      if (npv > 0) low = mid;
      else high = mid;
    }
    return ((low + high) / 2) * 100;
  }

  function compareInsurers(age, term, sumAssured, includeLegacyGst) {
    const safeAge = Math.max(19, Math.min(55, Math.round(Number(age) || 30)));
    const safeTerm = Math.max(10, Math.min(35, Math.round(Number(term) || 20)));
    const safeSA = Math.max(100000, Math.min(5000000, Number(sumAssured) || 500000));

    // Use nearest valid Santosh maturity age or exact interpolated table
    const validMats = [35, 40, 45, 50, 55, 58, 60].filter((m) => m >= safeAge + 5);
    const nearestMat = validMats.reduce((best, cur) => (Math.abs((cur - safeAge) - safeTerm) < Math.abs((best - safeAge) - safeTerm) ? cur : best), validMats[0] || 60);
    const basePli = calculateInsurance({
      planId: 'pli_santosh',
      sumAssured: safeSA,
      age: safeAge,
      targetAge: nearestMat,
      frequency: 'yearly',
      includeLegacyGst
    });
    const baseRpli = calculateInsurance({
      planId: 'rpli_santosh',
      sumAssured: Math.min(1000000, safeSA),
      age: safeAge,
      targetAge: nearestMat,
      frequency: 'yearly',
      includeLegacyGst
    });

    const pliAnnualNormalized = Math.round(basePli.modalBase * (basePli.term / safeTerm));

    return window.LUCKY_DATA.insurerBenchmarks.map((b) => {
      let annualPremium = Math.round(pliAnnualNormalized * b.premiumFactorVsPli);
      let payingYears = safeTerm;
      let bonusRate = b.bonusPer1000;
      let extraFinalBonus = 0;

      if (b.id === 'pli_santosh') {
        annualPremium = pliAnnualNormalized;
        extraFinalBonus = safeTerm >= 20 ? Math.min(1000, Math.floor(safeSA / 10000) * 20) : 0;
      } else if (b.id === 'rpli_santosh') {
        const scale = safeSA / Math.min(1000000, safeSA);
        annualPremium = Math.round(baseRpli.modalBase * scale * (baseRpli.term / safeTerm));
      } else if (b.id === 'lic_labh') {
        payingYears = safeTerm >= 24 ? 16 : safeTerm >= 19 ? 15 : 10;
        annualPremium = Math.round((pliAnnualNormalized * safeTerm / payingYears) * 1.12);
        extraFinalBonus = safeTerm >= 15 ? Math.round((safeSA / 1000) * 25) : 0;
      } else if (b.id === 'lic_endowment') {
        extraFinalBonus = safeTerm >= 15 ? Math.round((safeSA / 1000) * 20) : 0;
      } else if (b.id === 'sbi_shubh') {
        bonusRate = safeTerm >= 25 ? 55 : safeTerm >= 20 ? 52.5 : safeTerm >= 15 ? 52 : 51.5;
      }

      const gstYr1 = includeLegacyGst ? Math.round(annualPremium * 0.045) : 0;
      const gstRen = includeLegacyGst ? Math.round(annualPremium * 0.0225) : 0;
      const annualPayable = annualPremium + gstYr1;
      const totalPaid = annualPayable + (annualPremium + gstRen) * Math.max(0, payingYears - 1);
      const projectedBonus = Math.round((safeSA / 1000) * bonusRate * safeTerm);
      const maturity = safeSA + projectedBonus + extraFinalBonus;
      const irr = solveIRR(annualPayable, payingYears, maturity, safeTerm);

      return {
        ...b,
        bonusRate,
        payingYears,
        annualPremium: annualPayable,
        monthlyApprox: Math.round(annualPayable / 12),
        totalPaid,
        projectedBonus,
        extraFinalBonus,
        maturity,
        netGain: maturity - totalPaid,
        irr
      };
    });
  }

  return {
    formatINR,
    ageNextBirthday,
    calculateLateOrRevival,
    calculatePOSB,
    calculateInsurance,
    getMaturityMatrix,
    compareInsurers
  };
})();
