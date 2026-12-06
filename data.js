// Lucky Info — Verified Official Data for POSB, PLI/RPLI (Portal + PDF), Citizen Charter, Contact & Insurer Comparison

window.LUCKY_DATA = {
  i18n: {
    en: {
      brandTitle: "Lucky's Fin Info",
      brandSubtitle: 'DAK SEWA • JAN SEWA',
      welcomeSub: "Welcome to Lucky's Fin Info!",
      navHome: 'Home',
      navTrack: 'Track',
      navServices: 'Services',
      navCalc: 'Calculators',
      navCharter: 'Charter'
    },
    hi: {
      brandTitle: 'लकीज़ फिन इन्फो',
      brandSubtitle: 'डाक सेवा • जन सेवा',
      welcomeSub: 'लकीज़ फिन इन्फो में आपका स्वागत है!',
      navHome: 'होम',
      navTrack: 'ट्रैक',
      navServices: 'सेवाएं',
      navCalc: 'कैलकुलेटर',
      navCharter: 'चार्टर'
    }
  },

  promoSlides: [
    {
      tag: 'PLI / RPLI • Low Premium High Bonus',
      title: 'Insuring Lives, Assuring Happiness with India Post',
      desc: 'Verified Bonus up to ₹76/₹1,000 SA/yr, 0% GST, and instant Live Proposal Quotes.',
      cta: 'Get Live Quote',
      action: 'quote'
    },
    {
      tag: 'POSB Small Savings • Govt. Backed',
      title: 'Earn up to 8.2% p.a. on SSY & SCSS',
      desc: 'Exact compounding & year-by-year ledger for PPF, NSC, KVP, MIS, RD, TD & MSSC.',
      cta: 'Open Savings',
      action: 'savings'
    },
    {
      tag: 'Track N Trace • Speed Post & e-MO',
      title: 'Track Consignments & View Citizen Charter',
      desc: 'Check transit timelines, 15-day acceptance norms, or connect with Lankalakoderu SO.',
      cta: 'Track Article',
      action: 'track'
    }
  ],

  mockArticles: {
    EE123456789IN: {
      id: 'EE123456789IN',
      type: 'Inland Speed Post',
      status: 'Delivered',
      statusClass: 'status-delivered',
      origin: 'New Delhi GPO (110001)',
      destination: 'Lankalakoderu SO (534247)',
      bookedOn: '02 Dec 2026, 11:14',
      tariff: '₹71.00',
      weight: '180 g',
      deliveredTo: 'Recipient (ePOD Confirmed)',
      events: [
        { date: '05 Dec 2026, 14:22', office: 'Lankalakoderu SO', event: 'Item Delivered (Confirmed)' },
        { date: '05 Dec 2026, 09:05', office: 'Lankalakoderu SO', event: 'Out for Delivery' },
        { date: '04 Dec 2026, 21:40', office: 'Bhimavaram NSH', event: 'Item Received at Delivery Hub' },
        { date: '03 Dec 2026, 18:10', office: 'Delhi Airport TMO', event: 'Item Dispatched via Air' },
        { date: '02 Dec 2026, 16:45', office: 'New Delhi NSH', event: 'Item Bagged' },
        { date: '02 Dec 2026, 11:14', office: 'New Delhi GPO', event: 'Item Booked' }
      ]
    },
    RK987654321IN: {
      id: 'RK987654321IN',
      type: 'Registered Letter',
      status: 'In Transit',
      statusClass: 'status-transit',
      origin: 'Vijayawada HO (520001)',
      destination: 'Lankalakoderu SO (534247)',
      bookedOn: '04 Dec 2026, 10:30',
      tariff: '₹39.00',
      weight: '45 g',
      deliveredTo: 'Expected by 07 Dec 2026',
      events: [
        { date: '06 Dec 2026, 06:15', office: 'Bhimavaram RMS', event: 'Item Received at Sorting Hub' },
        { date: '05 Dec 2026, 20:50', office: 'Vijayawada TMO', event: 'Item Dispatched' },
        { date: '04 Dec 2026, 17:12', office: 'Vijayawada HO', event: 'Item Bagged' },
        { date: '04 Dec 2026, 10:30', office: 'Vijayawada HO', event: 'Item Booked' }
      ]
    },
    CP456123789IN: {
      id: 'CP456123789IN',
      type: 'Business Parcel',
      status: 'Out for Delivery',
      statusClass: 'status-pending',
      origin: 'Hyderabad GPO (500001)',
      destination: 'Lankalakoderu SO (534247)',
      bookedOn: '01 Dec 2026, 13:05',
      tariff: '₹114.00',
      weight: '920 g',
      deliveredTo: 'Beat Postman Assigned',
      events: [
        { date: '06 Dec 2026, 08:40', office: 'Lankalakoderu SO', event: 'Out for Delivery' },
        { date: '05 Dec 2026, 19:20', office: 'Bhimavaram Parcel Hub', event: 'Item Received at Hub' },
        { date: '03 Dec 2026, 15:00', office: 'Hyderabad RMS', event: 'Item Dispatched' },
        { date: '01 Dec 2026, 13:05', office: 'Hyderabad GPO', event: 'Item Booked' }
      ]
    },
    EM112233445IN: {
      id: 'EM112233445IN',
      type: 'Electronic Money Order (e-MO)',
      status: 'Paid to Payee',
      statusClass: 'status-delivered',
      origin: 'Chennai GPO (600001)',
      destination: 'Lankalakoderu SO (534247)',
      bookedOn: '03 Dec 2026, 09:50',
      tariff: '₹2,500.00 (Comm. ₹125)',
      weight: 'Digital Remittance',
      deliveredTo: 'Payee Paid (Biometric e-MO Receipt)',
      events: [
        { date: '04 Dec 2026, 13:18', office: 'Lankalakoderu SO', event: 'e-MO Paid to Payee' },
        { date: '03 Dec 2026, 14:00', office: 'Lankalakoderu SO', event: 'e-MO Printed & Assigned' },
        { date: '03 Dec 2026, 09:52', office: 'CEPT e-MO Server', event: 'Transmitted Electronically' },
        { date: '03 Dec 2026, 09:50', office: 'Chennai GPO', event: 'e-MO Booked' }
      ]
    }
  },

  contactAdvisor: {
    name: 'M. Lakshmipathi',
    designation: 'Postal Assistant',
    office: 'Lankalakoderu SO',
    phone: '8919009500',
    callCentre: '18002666868',
    directorate: 'Directorate of Postal Life Insurance, Chanakyapuri, New Delhi - 110021',
    hqEmail: 'ddgpgq@indiapost.gov.in',
    portalUrl: 'https://ims.indiapost.gov.in/plicustomerportal/home'
  },

  portalAnnouncements: [
    { date: '15 Jan 2026', badge: 'New', title: 'FY 2025-26 Premium Receipts Available', desc: 'Download annual PLI/RPLI receipts for Sec 80C income tax filing on the Dak Bima Sewa Portal.' },
    { date: '10 Jan 2026', badge: 'Update', title: 'Declared Bonus Rates Active (PLI ₹48–₹76 | RPLI ₹45–₹60)', desc: 'Reversionary bonus rates per ₹1,000 SA/yr as notified by Directorate of PLI.' },
    { date: '02 Jan 2026', badge: 'Notice', title: 'Online RPLI Payment Enabled', desc: 'Customers can pay RPLI premiums via UPI, Net-banking, Debit Cards, IPPB & POSB.' }
  ],

  citizenCharter: [
    { sl: 1, work: 'Issue of acceptance letter and policy bond', desc: 'Time taken from the receipt of completed documents', days: '15 days' },
    { sl: 2, work: 'Revival / Conversion', desc: 'Time taken from the receipt of completed documents', days: '15 days' },
    { sl: 3, work: 'Loan, change of nomination, assignment of policy, issue of duplicate policy bond', desc: 'Time taken on receipt of request', days: '10 days' },
    { sl: 4, work: 'Change of address', desc: 'Time taken on receipt of request', days: '5 days' },
    { sl: 5, work: 'Maturity claim / paid up value / survival benefit payment', desc: 'Time taken from the receipt of completed documents', days: '15 days' },
    { sl: 6, work: 'Settlement of PLI / RPLI death claims (with / without nomination)', desc: 'Time taken from the receipt of required documents', days: '30 days' },
    { sl: 7, work: 'Settlement of PLI / RPLI death claims (involving investigation)', desc: 'Cases requiring field investigation', days: '90 days' }
  ],

  policyRulesHighlights: [
    { title: 'Non-Medical Limits', text: 'PLI: Non-medical up to ₹2 Lakh regardless of age; up to ₹5 Lakh if proposer age ≤ 40 yrs. RPLI: Non-medical up to ₹1 Lakh if proposer age ≤ 35 yrs. Bal Jeevan Bima: No medical exam for child.' },
    { title: 'Advance Payment & SA Rebates', text: 'PLI: 1% (6 months) & 2% (12+ months). RPLI: 0.5% (3 months), 1% (6 months) & 2% (12+ months). High SA rebate: ₹1/month per ₹20,000 SA in EA/WLA/AEA.' },
    { title: 'Loan & Surrender Facility', text: 'Loan after 4 yrs (WLA/CWLA) or 3 yrs (EA/Yugal) at 10% p.a. half-yearly. Surrender after 3 yrs (bonus on reduced SA paid if surrendered after 5 yrs). Not available on AEA / Children.' },
    { title: 'Revival, Late Fee & Claims', text: 'Late fee 1%/month. Lapsed policy revivable any number of times within 5 years at 12% p.a. interest + good health certificate. Suicide claim admissibility: 1 year. Up to 3 nominees allowed.' },
    { title: 'Digital & Operational Enhancements', text: 'Download e-PLI/RPLI policy bond via DigiLocker, merge multiple policies into one customer ID, get 2-month advance maturity SMS/Email alerts, and pay online via UPI/NetBanking.' }
  ],

  posbSchemes: {
    ssy: {
      id: 'ssy', name: 'Sukanya Samriddhi Yojana (SSY)', shortName: 'SSY', rate: 8.2,
      minDeposit: 250, maxDeposit: 150000, inputMode: 'annual', defaultAmount: 50000,
      defaultTenure: 21, depositYears: 15, tenureLocked: true, compounding: 'Compounded Annually',
      payoutRule: 'Paid at Maturity (21 yrs; deposits for first 15 yrs)',
      taxStatus: 'EEE (Sec 80C + Tax-Free Interest & Maturity)',
      formulaText: 'Bal(y) = (Bal(y-1) + Deposit_if_y<=15) × (1 + 8.2/100), for y = 1..21'
    },
    scss: {
      id: 'scss', name: 'Senior Citizens Savings Scheme (SCSS)', shortName: 'SCSS', rate: 8.2,
      minDeposit: 1000, maxDeposit: 3000000, inputMode: 'lumpsum', defaultAmount: 500000,
      defaultTenure: 5, tenureLocked: true, compounding: 'Payable Quarterly (Non-Cumulative)',
      payoutRule: 'Quarterly Interest Payout for 5 Years',
      taxStatus: 'Sec 80C Eligible (Interest Taxable)',
      formulaText: 'Quarterly Payout = Principal × (8.2 / 400); Total = Principal + 20 × Quarterly'
    },
    nsc: {
      id: 'nsc', name: 'National Savings Certificate (NSC VIII Issue)', shortName: 'NSC', rate: 7.7,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 5, tenureLocked: true, compounding: 'Compounded Annually',
      payoutRule: 'Paid at Maturity (5 Years)',
      taxStatus: 'Sec 80C Eligible (First 4 yrs accrued interest eligible for 80C)',
      formulaText: 'Maturity = P × (1 + 7.7/100)^5'
    },
    kvp: {
      id: 'kvp', name: 'Kisan Vikas Patra (KVP)', shortName: 'KVP', rate: 7.5,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 9.5833, tenureLocked: true, compounding: 'Compounded Annually',
      payoutRule: 'Doubles in 115 Months (9 Years 7 Months)',
      taxStatus: 'Interest Taxable (No Sec 80C)',
      formulaText: 'Maturity = 2 × Principal at 115 Months (7.5% p.a. compounded annually)'
    },
    mssc: {
      id: 'mssc', name: 'Mahila Samman Savings Certificate (MSSC)', shortName: 'MSSC', rate: 7.5,
      minDeposit: 1000, maxDeposit: 200000, inputMode: 'lumpsum', defaultAmount: 200000,
      defaultTenure: 2, tenureLocked: true, compounding: 'Compounded Quarterly',
      payoutRule: 'Paid at Maturity (2 Years)',
      taxStatus: 'Interest Taxable (No Sec 80C)',
      formulaText: 'Maturity = P × (1 + 7.5/400)^(4×2)'
    },
    mis: {
      id: 'mis', name: 'Post Office Monthly Income Scheme (MIS)', shortName: 'MIS', rate: 7.4,
      minDeposit: 1000, maxDeposit: 900000, maxJoint: 1500000, inputMode: 'lumpsum', defaultAmount: 300000,
      defaultTenure: 5, tenureLocked: true, compounding: 'Payable Monthly (Simple)',
      payoutRule: 'Monthly Interest Payout for 5 Years',
      taxStatus: 'Interest Taxable (No Sec 80C)',
      formulaText: 'Monthly Payout = Principal × (7.4 / 1200); Total = Principal + 60 × Monthly'
    },
    ppf: {
      id: 'ppf', name: 'Public Provident Fund (PPF)', shortName: 'PPF', rate: 7.1,
      minDeposit: 500, maxDeposit: 150000, inputMode: 'annual', defaultAmount: 100000,
      defaultTenure: 15, tenureLocked: false, compounding: 'Compounded Annually',
      payoutRule: 'Paid at Maturity (15 Years, extendable in 5-yr blocks)',
      taxStatus: 'EEE (Sec 80C + Tax-Free Interest & Maturity)',
      formulaText: 'Bal(y) = (Bal(y-1) + AnnualDeposit) × (1 + 7.1/100)'
    },
    td5: {
      id: 'td5', name: 'Time Deposit — 5 Year (TD)', shortName: '5Y TD', rate: 7.5,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 5, tenureLocked: true, compounding: 'Compounded Quarterly, Paid Annually',
      payoutRule: 'Annual Interest Payout for 5 Years',
      taxStatus: '5-Yr TD Eligible for Sec 80C',
      formulaText: 'Annual Interest = P × ((1 + 7.5/400)^4 - 1)'
    },
    td3: {
      id: 'td3', name: 'Time Deposit — 3 Year (TD)', shortName: '3Y TD', rate: 7.1,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 3, tenureLocked: true, compounding: 'Compounded Quarterly, Paid Annually',
      payoutRule: 'Annual Interest Payout for 3 Years',
      taxStatus: 'Interest Taxable',
      formulaText: 'Annual Interest = P × ((1 + 7.1/400)^4 - 1)'
    },
    td2: {
      id: 'td2', name: 'Time Deposit — 2 Year (TD)', shortName: '2Y TD', rate: 7.0,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 2, tenureLocked: true, compounding: 'Compounded Quarterly, Paid Annually',
      payoutRule: 'Annual Interest Payout for 2 Years',
      taxStatus: 'Interest Taxable',
      formulaText: 'Annual Interest = P × ((1 + 7.0/400)^4 - 1)'
    },
    td1: {
      id: 'td1', name: 'Time Deposit — 1 Year (TD)', shortName: '1Y TD', rate: 6.9,
      minDeposit: 1000, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 100000,
      defaultTenure: 1, tenureLocked: true, compounding: 'Compounded Quarterly, Paid Annually',
      payoutRule: 'Annual Interest Payout (1 Year)',
      taxStatus: 'Interest Taxable',
      formulaText: 'Annual Interest = P × ((1 + 6.9/400)^4 - 1)'
    },
    rd: {
      id: 'rd', name: '5-Year Recurring Deposit (RD)', shortName: '5Y RD', rate: 6.7,
      minDeposit: 100, maxDeposit: null, inputMode: 'monthly', defaultAmount: 5000,
      defaultTenure: 5, tenureLocked: true, compounding: 'Compounded Quarterly',
      payoutRule: 'Paid at Maturity (60 Monthly Deposits)',
      taxStatus: 'Interest Taxable',
      formulaText: 'M = Sum_{m=1..60} [ P × (1 + 6.7/400)^((60 - m + 1)/3) ]'
    },
    sb: {
      id: 'sb', name: 'Post Office Savings Account (POSA)', shortName: 'POSA', rate: 4.0,
      minDeposit: 500, maxDeposit: null, inputMode: 'lumpsum', defaultAmount: 50000,
      defaultTenure: 1, tenureLocked: false, compounding: 'Simple Interest, Credited Annually',
      payoutRule: '4.0% p.a. on min balance between 10th & month-end',
      taxStatus: 'Sec 80TTA Exemption up to ₹10,000 + ₹3,500 (10(15))',
      formulaText: 'Annual Interest = Balance × (4.0 / 100)'
    }
  },

  // Official PLI & RPLI Bonus Rates verified from both Portal (2026) and Directorate PDF (Page 6)
  insurancePlans: {
    pli_santosh: {
      id: 'pli_santosh', category: 'PLI', name: 'PLI — Santosh (Endowment Assurance)',
      bonusPer1000: 52, terminalBonusEligible: true, minSA: 20000, maxSA: 5000000,
      minAge: 19, maxAge: 55, maturityOptions: [35, 40, 45, 50, 55, 58, 60],
      modeType: 'maturityAge', loanYears: 3, surrenderYears: 3,
      summary: 'Maturity at 35/40/45/50/55/58/60 yrs. Bonus ₹52/1k + Terminal Bonus (term ≥ 20y). Loan & Surrender after 3 yrs.'
    },
    pli_suraksha: {
      id: 'pli_suraksha', category: 'PLI', name: 'PLI — Suraksha (Whole Life Assurance)',
      bonusPer1000: 76, terminalBonusEligible: true, minSA: 20000, maxSA: 5000000,
      minAge: 19, maxAge: 55, ceasingOptions: [55, 58, 60], maturityFixedAge: 80,
      modeType: 'ceasingAge', loanYears: 4, surrenderYears: 3,
      summary: 'Cover till age 80 (or death). Bonus ₹76/1k + Terminal Bonus. Ceasing age 55/58/60; convertible to EA up to age 59.'
    },
    pli_suvidha: {
      id: 'pli_suvidha', category: 'PLI', name: 'PLI — Suvidha (Convertible Whole Life)',
      bonusPer1000: 76, terminalBonusEligible: true, minSA: 20000, maxSA: 5000000,
      minAge: 19, maxAge: 55, ceasingOptions: [55, 58, 60], maturityFixedAge: 80,
      modeType: 'ceasingAge', loanYears: 4, surrenderYears: 3,
      summary: 'WLA bonus ₹76/1k; convertible to Endowment (₹52/1k) after 5 yrs and before 6 yrs of taking policy.'
    },
    pli_sumangal: {
      id: 'pli_sumangal', category: 'PLI', name: 'PLI — Sumangal (Anticipated Endowment)',
      bonusPer1000: 48, terminalBonusEligible: false, minSA: 20000, maxSA: 5000000,
      minAge: 19, maxAge: 45, termOptions: [15, 20],
      modeType: 'fixedTerm', loanYears: 0, surrenderYears: 0,
      summary: 'Money Back (15y: max age 45; 20y: max age 40). 20% SA at periodic milestones + 40% SA & ₹48/1k bonus at maturity.'
    },
    pli_yugal: {
      id: 'pli_yugal', category: 'PLI', name: 'PLI — Yugal Suraksha (Joint Life)',
      bonusPer1000: 52, terminalBonusEligible: false, minSA: 20000, maxSA: 5000000,
      minAge: 21, maxAge: 45, termOptions: [5, 10, 15, 20],
      modeType: 'fixedTerm', loanYears: 3, surrenderYears: 3,
      summary: 'Covers both spouses (21–45 yrs, one PLI-eligible). Bonus ₹52/1k. Loan & Surrender after 3 yrs.'
    },
    pli_bal_jeevan: {
      id: 'pli_bal_jeevan', category: 'PLI', name: 'PLI — Bal Jeevan Bima (Children Policy)',
      bonusPer1000: 52, terminalBonusEligible: false, minSA: 20000, maxSA: 300000,
      minAge: 5, maxAge: 20, termOptions: [5, 10, 15, 20],
      modeType: 'fixedTerm', loanYears: 0, surrenderYears: 0,
      summary: 'Child 5–20 yrs, Parent < 45 yrs (max 2 children). SA ₹20k–₹3L (≤ parent SA). No child medical; premium waived on parent death.'
    },
    rpli_santosh: {
      id: 'rpli_santosh', category: 'RPLI', name: 'RPLI — Gram Santosh (Endowment)',
      bonusPer1000: 48, terminalBonusEligible: false, minSA: 10000, maxSA: 1000000,
      minAge: 19, maxAge: 55, maturityOptions: [35, 40, 45, 50, 55, 58, 60],
      modeType: 'maturityAge', loanYears: 3, surrenderYears: 3,
      summary: 'Rural Endowment (₹10k–₹10L). Bonus ₹48/1k. 0.5% (3m), 1% (6m), 2% (12m) advance rebates. Loan & Surrender after 3 yrs.'
    },
    rpli_suraksha: {
      id: 'rpli_suraksha', category: 'RPLI', name: 'RPLI — Gram Suraksha (Whole Life)',
      bonusPer1000: 60, terminalBonusEligible: false, minSA: 10000, maxSA: 1000000,
      minAge: 19, maxAge: 55, ceasingOptions: [55, 58, 60], maturityFixedAge: 80,
      modeType: 'ceasingAge', loanYears: 4, surrenderYears: 3,
      summary: 'Rural Whole Life till age 80 (₹10k–₹10L). Bonus ₹60/1k. Loan 4 yrs, Surrender 3 yrs.'
    },
    rpli_suvidha: {
      id: 'rpli_suvidha', category: 'RPLI', name: 'RPLI — Gram Suvidha (Convertible WLA)',
      bonusPer1000: 60, terminalBonusEligible: false, minSA: 10000, maxSA: 1000000,
      minAge: 19, maxAge: 45, ceasingOptions: [55, 58, 60], maturityFixedAge: 80,
      modeType: 'ceasingAge', loanYears: 4, surrenderYears: 3,
      summary: 'Entry 19–45 yrs. WLA bonus ₹60/1k; convertible to EA (₹48/1k) between 5th & 6th year.'
    },
    rpli_sumangal: {
      id: 'rpli_sumangal', category: 'RPLI', name: 'RPLI — Gram Sumangal (Money Back)',
      bonusPer1000: 45, terminalBonusEligible: false, minSA: 10000, maxSA: 1000000,
      minAge: 19, maxAge: 40, termOptions: [15, 20],
      modeType: 'fixedTerm', loanYears: 0, surrenderYears: 0,
      summary: 'Rural Money Back (15 or 20 yrs, max entry 40 yrs). Bonus ₹45/1k. No loan/surrender.'
    },
    rpli_priya: {
      id: 'rpli_priya', category: 'RPLI', name: 'RPLI — Gram Priya (10-Yr Money Back)',
      bonusPer1000: 45, terminalBonusEligible: false, minSA: 10000, maxSA: 1000000,
      minAge: 20, maxAge: 45, termOptions: [10],
      modeType: 'fixedTerm', loanYears: 0, surrenderYears: 0,
      summary: '10-yr rural money back: 20% at Yr 4 & 7, 60% + ₹45/1k bonus at Yr 10. 1-yr interest waiver on natural calamities.'
    },
    rpli_bal_jeevan: {
      id: 'rpli_bal_jeevan', category: 'RPLI', name: 'RPLI — Gram Bal Jeevan Bima (Children)',
      bonusPer1000: 48, terminalBonusEligible: false, minSA: 20000, maxSA: 100000,
      minAge: 5, maxAge: 20, termOptions: [5, 10, 15, 20],
      modeType: 'fixedTerm', loanYears: 0, surrenderYears: 0,
      summary: 'Rural Children Policy (SA ₹20k–₹1L, child 5–20 yrs, parent < 45 yrs). Bonus ₹48/1k. Premium waived on parent death.'
    }
  },

  santoshVerifiedPer5000: {
    19: { 35: 26, 40: 19, 45: 15, 50: 12, 55: 10, 58: 9, 60: 9 },
    20: { 35: 27, 40: 20, 45: 16, 50: 13, 55: 10, 58: 10, 60: 9 },
    21: { 35: 29, 40: 21, 45: 16, 50: 13, 55: 11, 58: 10, 60: 9 },
    22: { 35: 32, 40: 22, 45: 17, 50: 14, 55: 11, 58: 10, 60: 10 },
    23: { 35: 35, 40: 24, 45: 18, 50: 14, 55: 12, 58: 10, 60: 10 },
    24: { 35: 38, 40: 26, 45: 19, 50: 15, 55: 12, 58: 11, 60: 10 },
    25: { 35: 42, 40: 27, 45: 20, 50: 16, 55: 13, 58: 11, 60: 11 }
  },

  insurerBenchmarks: [
    { id: 'pli_santosh', insurer: 'India Post (PLI)', plan: 'Santosh (Endowment)', sector: 'Govt. of India', bonusPer1000: 52, terminalBonusNote: '₹20/₹10,000 SA (max ₹1,000) for Term ≥ 20y', csr: '99.0%+ (Govt. Sovereign)', eligibility: 'Govt / PSU / Defense / Banks / NSE-BSE / Professionals', maxSA: '₹50 Lakhs', premiumFactorVsPli: 1.0, limitedPay: 'Regular Pay (up to Maturity Age)', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'rpli_santosh', insurer: 'India Post (RPLI)', plan: 'Gram Santosh (Endowment)', sector: 'Govt. of India', bonusPer1000: 48, terminalBonusNote: 'Simple Reversionary Bonus', csr: '98.5%+ (Govt. Sovereign)', eligibility: 'Rural Residents Across India', maxSA: '₹10 Lakhs', premiumFactorVsPli: 1.03, limitedPay: 'Regular Pay (up to Maturity Age)', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'lic_endowment', insurer: 'LIC of India', plan: 'New Endowment (Plan 914)', sector: 'Public Sector', bonusPer1000: 39, terminalBonusNote: 'Final Additional Bonus (FAB) at Maturity', csr: '95.0% – 98.0%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.18, limitedPay: 'Regular Pay (12–35 yrs)', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'lic_labh', insurer: 'LIC of India', plan: 'Jeevan Labh (Plan 936/736)', sector: 'Public Sector', bonusPer1000: 45, terminalBonusNote: 'Final Additional Bonus (FAB) + Limited Pay', csr: '95.0% – 98.0%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.32, limitedPay: 'Limited Pay (10/15/16 yrs for 16/21/25y term)', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'sbi_shubh', insurer: 'SBI Life Insurance', plan: 'Shubh Nivesh (Endowment)', sector: 'Private (Bank-Backed)', bonusPer1000: 52.5, terminalBonusNote: '5.15%–5.50% SRB by term + Terminal Bonus', csr: '95.0% – 97.5%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.24, limitedPay: 'Regular / Single Pay', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'hdfc_sanchay', insurer: 'HDFC Life Insurance', plan: 'Sanchay Par Advantage', sector: 'Private Sector', bonusPer1000: 44, terminalBonusNote: 'Annual Cash / Reversionary Bonus from Par Pool', csr: '99.0% – 99.7%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.28, limitedPay: 'Limited / Regular Pay', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'icici_savings', insurer: 'ICICI Prudential Life', plan: 'Savings Suraksha / Par', sector: 'Private Sector', bonusPer1000: 42, terminalBonusNote: 'Guaranteed Additions + Reversionary Bonus', csr: '98.3% – 99.3%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.27, limitedPay: 'Limited Pay (5–12 yrs)', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' },
    { id: 'max_smart', insurer: 'Axis Max Life Insurance', plan: 'Participating Endowment', sector: 'Private Sector', bonusPer1000: 45, terminalBonusNote: 'Reversionary Bonus + Terminal Bonus', csr: '99.7% – 99.8%', eligibility: 'All Indian Citizens', maxSA: 'No Upper Limit', premiumFactorVsPli: 1.25, limitedPay: 'Limited / Regular Pay', taxBenefit: 'Sec 80C + Sec 10(10D) • 0% GST' }
  ]
};
