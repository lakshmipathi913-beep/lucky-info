// Lucky Info — Exact POSB, PLI/RPLI & Life Insurance Comparison Engine

window.LuckyCalculators = (function () {
  function formatINR(amount, decimals) {
    const d = typeof decimals === 'number' ? decimals : 0;
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  /**
   * Exact India Post Small Savings (POSB) Calculator
   */
  function calculatePOSB(schemeId, rawAmount, tenureOverride) {
    const scheme = window.LUCKY_DATA.posbSchemes[schemeId] || window.LUCKY_DATA.posbSchemes.ppf;
    const P = Math.max(0, Number(rawAmount) || scheme.defaultAmount);
    const rate = scheme.rate;
    const r = rate / 100;
    const years = scheme.tenureLocked
      ? scheme.defaultTenure
      : Math.max(1, Math.min(40, Math.round(Number(tenureOverride) || scheme.defaultTenure)));

    const warnings = [];
    if (P < scheme.minDeposit) {
      warnings.push(`Below official minimum deposit of ${formatINR(scheme.minDeposit)}.`);
    }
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
      const depYears = 15;
      let bal = 0;
      for (let y = 1; y <= 21; y++) {
        const dep = y <= depYears ? P : 0;
        invested += dep;
        const opening = bal;
        const interest = (opening + dep) * r;
        bal = opening + dep + interest;
        totalInterest += interest;
        schedule.push({ year: y, deposit: dep, interest, balance: bal });
      }
      maturity = bal;
    } else if (schemeId === 'ppf') {
      let bal = 0;
      for (let y = 1; y <= years; y++) {
        invested += P;
        const opening = bal;
        const interest = (opening + P) * r;
        bal = opening + P + interest;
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
      // Official rule: Doubles in 115 months (9 yrs 7 mos)
      const fullYears = 9;
      let bal = P;
      for (let y = 1; y <= fullYears; y++) {
        const interest = bal * r;
        bal += interest;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest, balance: bal });
      }
      const finalPartial = 2 * P - bal;
      schedule.push({ year: '9Y 7M (115m)', deposit: 0, interest: finalPartial, balance: 2 * P });
      maturity = 2 * P;
      totalInterest = P;
    } else if (schemeId === 'mssc') {
      invested = P;
      // Compounded quarterly for 2 years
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
      const totalMonths = 60;
      const qRate = r / 4;
      invested = P * totalMonths;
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
      // POSA (4.0% simple interest)
      invested = P;
      const annualInt = P * r;
      periodicPayout = { label: 'Annual Simple Interest', value: annualInt };
      for (let y = 1; y <= years; y++) {
        totalInterest += annualInt;
        schedule.push({ year: y, deposit: y === 1 ? P : 0, interest: annualInt, balance: P + totalInterest });
      }
      maturity = P + totalInterest;
    }

    return {
      scheme,
      years,
      invested,
      totalInterest,
      maturity,
      periodicPayout,
      schedule,
      warnings
    };
  }

  /**
   * Calibrated PLI / RPLI Rate Lookup & Actuarial Model
   * Uses exact India Post tabular rates per Rs 5,000 SA for verified Santosh cells (Ages 19-25),
   * and calibrated India Post mortality/reserve curve for other ages & plans.
   */
  function getRatePer5000Monthly(plan, age, term, payingTerm) {
    // 1. Exact verified India Post Santosh table (Ages 19-25)
    if (plan.id === 'pli_santosh') {
      const matAge = age + term;
      const row = window.LUCKY_DATA.santoshVerifiedPer5000[age];
      if (row && row[matAge]) {
        return { ratePer5000: row[matAge], isExactTable: true };
      }
    }

    // 2. Calibrated India Post Actuarial Formula per Rs 5,000 SA
    // Fitted directly to India Post Santosh (19-25) and Suraksha (Age 19: 1515/1463/1411 per 10L)
    if (plan.modeType === 'ceasingAge') {
      // Whole Life Assurance (Suraksha / Suvidha / RPLI equivalents)
      // At Age 19, SA 10L (200 units of 5000, rebate 50): ceasing 55->1515 (7.825/5k), 58->1463 (7.565/5k), 60->1411 (7.305/5k)
      const baseAt19 = payingTerm <= 36 ? 7.82 : payingTerm <= 39 ? 7.56 : 7.30;
      const ageMultiplier = Math.pow(1.036, Math.max(0, age - 19));
      const termCompression = payingTerm < 36 ? Math.pow(36 / Math.max(5, payingTerm), 0.72) : 1;
      const planAdj = plan.id.includes('rpli') ? 1.03 : 1.0;
      const raw = baseAt19 * ageMultiplier * termCompression * planAdj;
      return { ratePer5000: Math.round(raw * 100) / 100, isExactTable: false };
    }

    // Endowment / Money Back / Joint Life calibrated to Santosh verified table
    // Notice Santosh verified table: 5000 / (term * 12) * 0.90 + mortality_loading(age)
    // Check Age 19, Term 16: 5000/192 = 26.04 -> 26! Age 19, Term 41: 5000/492 = 10.16 -> 9!
    // Check Age 25, Term 10: 5000/120 = 41.67 -> 42! Age 25, Term 20: 5000/240 = 20.83 -> 20!
    const pureInstallment5k = 5000 / (payingTerm * 12);
    const mortalityLoad = 0.55 * Math.pow(1.095, Math.max(0, age - 22)) * (1 + payingTerm * 0.008);
    const discountFactor = payingTerm > 22 ? 0.91 : 0.97;
    let planFactor = 1.0;
    if (plan.id.includes('sumangal') || plan.id === 'rpli_priya') planFactor = 1.16; // Money-back liquidity cost
    else if (plan.id === 'pli_yugal') planFactor = 1.09; // Joint life cover
    else if (plan.id === 'rpli_santosh') planFactor = 1.03;

    const rate = Math.max(7, Math.round((pureInstallment5k * discountFactor + mortalityLoad) * planFactor));
    return { ratePer5000: rate, isExactTable: false };
  }

  function calculateInsurance(opts) {
    const plan = window.LUCKY_DATA.insurancePlans[opts.planId] || window.LUCKY_DATA.insurancePlans.pli_santosh;
    const sumAssured = Math.max(plan.minSA, Math.min(plan.maxSA, Number(opts.sumAssured) || 500000));
    const age = Math.max(plan.minAge, Math.min(plan.maxAge, Math.round(Number(opts.age) || 25)));
    const freq = opts.frequency || 'monthly';
    const includeLegacyGst = Boolean(opts.includeLegacyGst);

    let term = 20;
    let payingTerm = 20;
    let maturityAge = age + term;
    let bonusYears = term;

    if (plan.modeType === 'maturityAge') {
      const chosenMat = Number(opts.targetAge) || 55;
      maturityAge = Math.max(age + 5, chosenMat);
      term = maturityAge - age;
      payingTerm = term;
      bonusYears = term;
    } else if (plan.modeType === 'ceasingAge') {
      const ceaseAge = Math.max(age + 5, Number(opts.targetAge) || 58);
      payingTerm = ceaseAge - age;
      maturityAge = 80;
      term = 80 - age;
      bonusYears = term;
    } else {
      term = Number(opts.fixedTerm) || plan.termOptions[0];
      payingTerm = term;
      maturityAge = age + term;
      bonusYears = term;
    }

    const { ratePer5000, isExactTable } = getRatePer5000Monthly(plan, age, term, payingTerm);

    // Base Monthly Premium & Official Sum Assured Rebate (Rs 1/month per Rs 20,000 SA in EA/WLA/AEA)
    const grossMonthly = (sumAssured / 5000) * ratePer5000;
    const isChildPlan = plan.id === 'pli_bal_jeevan' || plan.id === 'rpli_bal_jeevan';
    const saRebateMonthly = isChildPlan ? 0 : Math.floor(sumAssured / 20000) * 1;
    const netMonthly = Math.max(10, grossMonthly - saRebateMonthly);

    let monthsPerModal = 1;
    let advanceRebateRate = 0;
    let freqLabel = 'Monthly';
    if (freq === 'quarterly') {
      monthsPerModal = 3;
      // PDF Page 5: RPLI gives 0.5% rebate for 3 months advance deposit; PLI gives 0% for quarterly
      advanceRebateRate = plan.category === 'RPLI' ? 0.005 : 0;
      freqLabel = 'Quarterly';
    } else if (freq === 'half_yearly') {
      monthsPerModal = 6;
      advanceRebateRate = 0.01;
      freqLabel = 'Half-Yearly';
    } else if (freq === 'yearly') {
      monthsPerModal = 12;
      advanceRebateRate = 0.02;
      freqLabel = 'Yearly';
    }

    const modalBeforeAdvanceRebate = netMonthly * monthsPerModal;
    const advanceRebateAmount = modalBeforeAdvanceRebate * advanceRebateRate;
    const modalBase = Math.round(modalBeforeAdvanceRebate - advanceRebateAmount);

    // Effective Sep 22, 2025: Individual Life Insurance GST = 0%
    const gstYear1 = includeLegacyGst ? Math.round(modalBase * 0.045) : 0;
    const gstRenewal = includeLegacyGst ? Math.round(modalBase * 0.0225) : 0;
    const modalPayableYear1 = modalBase + gstYear1;
    const modalPayableRenewal = modalBase + gstRenewal;

    const paymentsPerYear = 12 / monthsPerModal;
    const totalPremiumPaid =
      modalPayableYear1 * paymentsPerYear +
      modalPayableRenewal * paymentsPerYear * Math.max(0, payingTerm - 1);

    // Bonus Calculation: (SA / 1000) * bonusPer1000 * bonusYears
    const annualBonus = (sumAssured / 1000) * plan.bonusPer1000;
    const totalBonus = annualBonus * bonusYears;

    // Terminal Bonus (Santosh & Suraksha, Term >= 20 yrs): Rs 20 per Rs 10,000 SA, max Rs 1,000
    let terminalBonus = 0;
    if (plan.terminalBonusEligible && term >= 20) {
      terminalBonus = Math.min(1000, Math.floor(sumAssured / 10000) * 20);
    }

    // Money-Back Survival Benefits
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

    const totalMaturityBenefit = sumAssured + totalBonus + terminalBonus;

    let medicalStatus = 'Medical Examination Mandatory';
    if (isChildPlan) {
      medicalStatus = 'No Medical Exam Necessary for Child';
    } else if (plan.category === 'PLI') {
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
      freqLabel,
      ratePer5000,
      isExactTable,
      grossMonthly,
      saRebateMonthly,
      advanceRebateRate,
      advanceRebateAmount,
      modalBase,
      gstYear1,
      gstRenewal,
      modalPayableYear1,
      modalPayableRenewal,
      totalPremiumPaid,
      annualBonus,
      totalBonus,
      terminalBonus,
      totalMaturityBenefit,
      netGain: totalMaturityBenefit - totalPremiumPaid,
      medicalStatus,
      survivalBenefits
    };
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

  /**
   * PDF Page 5: Late fee = 1% per month; Revival interest = 12% p.a.
   */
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

  /**
   * Solve annualized IRR for annual cashflows (-P for payingTerm years, +M at term)
   */
  function solveIRR(annualOutflow, payingTerm, maturityAmount, totalTerm) {
    if (annualOutflow <= 0 || maturityAmount <= 0) return 0;
    let low = -0.1;
    let high = 0.25;
    for (let iter = 0; iter < 50; iter++) {
      const mid = (low + high) / 2;
      let npv = maturityAmount / Math.pow(1 + mid, totalTerm);
      for (let y = 0; y < payingTerm; y++) {
        npv -= annualOutflow / Math.pow(1 + mid, y);
      }
      if (npv > 0) low = mid;
      else high = mid;
    }
    return ((low + high) / 2) * 100;
  }

  /**
   * Compare PLI / RPLI vs LIC vs Private Insurers
   */
  function compareInsurers(age, term, sumAssured, includeLegacyGst) {
    const safeAge = Math.max(19, Math.min(55, Math.round(Number(age) || 30)));
    const safeTerm = Math.max(10, Math.min(35, Math.round(Number(term) || 20)));
    const safeSA = Math.max(100000, Math.min(5000000, Number(sumAssured) || 500000));

    // Baseline PLI Santosh quote for comparison scaling
    const basePli = calculateInsurance({
      planId: 'pli_santosh',
      sumAssured: safeSA,
      age: safeAge,
      targetAge: safeAge + safeTerm,
      frequency: 'yearly',
      includeLegacyGst
    });

    return window.LUCKY_DATA.insurerBenchmarks.map((b) => {
      let annualPremium = Math.round(basePli.modalBase * b.premiumFactorVsPli);
      let payingYears = safeTerm;
      let bonusRate = b.bonusPer1000;
      let extraFinalBonus = 0;

      if (b.id === 'pli_santosh') {
        annualPremium = basePli.modalBase;
        extraFinalBonus = safeTerm >= 20 ? Math.min(1000, Math.floor(safeSA / 10000) * 20) : 0;
      } else if (b.id === 'lic_labh') {
        // LIC Jeevan Labh: Limited pay (16 pay for 25y, 15 pay for 21y, 10 pay for 16y)
        payingYears = safeTerm >= 24 ? 16 : safeTerm >= 19 ? 15 : 10;
        annualPremium = Math.round((basePli.modalBase * safeTerm / payingYears) * 1.12);
        extraFinalBonus = safeTerm >= 15 ? Math.round((safeSA / 1000) * 25) : 0;
      } else if (b.id === 'lic_endowment') {
        // Calibrated to LIC Plan 914 (Age 30, Term 20, SA 5L -> ~Rs 23,225 base)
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
    compareInsurers
  };
})();
