// Lucky's Fin Info — Client-Side A4 Quotation PDF Generator (%PDF-1.4)

(function (global) {
  function sanitizeAscii(str) {
    return String(str == null ? '' : str)
      .replace(/\u20B9/g, 'Rs. ')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2022/g, '|')
      .replace(/\u2265/g, '>=')
      .replace(/\u2264/g, '<=')
      .replace(/\u2192/g, '->')
      .replace(/\u2197/g, '')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function pdfEscape(str) {
    return sanitizeAscii(str)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function fmtRs(val) {
    const num = Math.round(Number(val) || 0);
    const neg = num < 0;
    const absStr = Math.abs(num).toLocaleString('en-IN');
    return (neg ? '-Rs. ' : 'Rs. ') + absStr;
  }

  function truncate(str, maxLen) {
    const s = sanitizeAscii(str);
    return s.length > maxLen ? s.slice(0, maxLen - 2) + '..' : s;
  }

  function rgbFill(r, g, b) {
    return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg`;
  }

  function rgbStroke(r, g, b) {
    return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG`;
  }

  function drawRect(cmds, x, y, w, h, fillRgb, strokeRgb) {
    cmds.push('q');
    if (fillRgb) cmds.push(rgbFill(fillRgb[0], fillRgb[1], fillRgb[2]));
    if (strokeRgb) cmds.push(rgbStroke(strokeRgb[0], strokeRgb[1], strokeRgb[2]) + ' 0.75 w');
    cmds.push(`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re ${fillRgb && strokeRgb ? 'B' : fillRgb ? 'f' : 'S'}`);
    cmds.push('Q');
  }

  function drawText(cmds, x, y, text, size, bold, colorRgb) {
    const c = colorRgb || [15, 23, 42];
    const font = bold ? '/F2' : '/F1';
    cmds.push('BT');
    cmds.push(`${font} ${size} Tf`);
    cmds.push(rgbFill(c[0], c[1], c[2]));
    cmds.push(`1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm`);
    cmds.push(`(${pdfEscape(text)}) Tj`);
    cmds.push('ET');
  }

  function drawTextRight(cmds, rightX, y, text, size, bold, colorRgb) {
    const clean = sanitizeAscii(text);
    const approxWidth = clean.length * size * (bold ? 0.53 : 0.49);
    drawText(cmds, Math.max(36, rightX - approxWidth), y, clean, size, bold, colorRgb);
  }

  function getAdvisor() {
    return (global.LUCKY_DATA && global.LUCKY_DATA.contactAdvisor) || {
      name: 'M. Lakshmipathi',
      designation: 'Postal Assistant',
      office: 'Lankalakoderu SO',
      phone: '8919009500'
    };
  }

  function drawBanner(cmds, pageW, left, right, title, subtitle, subTag, refLabel, dateStr) {
    drawRect(cmds, 0, 760, pageW, 82, [153, 27, 27], null);
    drawRect(cmds, 0, 755, pageW, 5, [251, 191, 36], null);
    drawText(cmds, left, 811, title, 16, true, [255, 255, 255]);
    drawText(cmds, left, 792, subtitle, 10, false, [254, 240, 138]);
    drawText(cmds, left, 774, subTag, 8.5, false, [255, 228, 230]);
    drawTextRight(cmds, right, 811, `Ref: ${refLabel}`, 10.5, true, [255, 255, 255]);
    drawTextRight(cmds, right, 793, `Date: ${dateStr}`, 9.5, false, [254, 240, 138]);
  }

  function drawAdvisorFooter(cmds, left, contentW, adv, noteText) {
    drawRect(cmds, left, 42, contentW, 56, [153, 27, 27], null);
    drawText(cmds, left + 12, 81, `Contact Postal Assistant for Proposal: ${adv.name}`, 10, true, [255, 255, 255]);
    drawText(cmds, left + 12, 65, `${adv.designation} | ${adv.office} | Mobile / WhatsApp: ${adv.phone}`, 9, false, [254, 240, 138]);
    drawText(cmds, left + 12, 50, 'Official Portal: https://ims.indiapost.gov.in/plicustomerportal/home | Toll-Free: 1800-266-6868', 8, false, [255, 228, 230]);
    drawText(cmds, left, 24, noteText, 7.5, false, [100, 116, 139]);
  }

  function compilePdfBytes(cmds) {
    const streamStr = cmds.join('\n') + '\n';
    const objects = [];
    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n');
    objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
    objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
    objects.push(`6 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream\nendobj\n`);

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj) => {
      offsets.push(pdf.length);
      pdf += obj;
    });
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) {
      bytes[i] = pdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  function buildQuotePdfBytes(opts) {
    const res = opts.res;
    const proposerName = opts.proposerName || 'Valued Citizen';
    const mobileOrPin = opts.mobileOrPin || '-';
    const quoteRef = opts.quoteRef || ('LIQ-' + String(Date.now()).slice(-6));
    const dateStr = opts.dateStr || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const adv = getAdvisor();

    const cmds = [];
    const pageW = 595;
    const left = 34;
    const right = 561;
    const contentW = right - left;

    // 1. Header Banner (India Post Crimson + Gold Accent)
    drawBanner(
      cmds, pageW, left, right,
      'INDIA POST - LUCKY INFO',
      'Official PLI / RPLI Premium & Maturity Quotation Report',
      'Dak Sewa Exact PDF Table Engine | 0% GST Applied',
      quoteRef, dateStr
    );

    // 2. Proposer & Selected Policy Summary Box
    let y = 738;
    drawRect(cmds, left, y - 82, contentW, 82, [248, 250, 252], [203, 213, 225]);
    drawRect(cmds, left, y - 20, contentW, 20, [241, 245, 249], [203, 213, 225]);
    drawText(cmds, left + 10, y - 13.5, 'PROPOSER & PLAN OVERVIEW', 9.5, true, [153, 27, 27]);
    drawTextRight(cmds, right - 10, y - 13.5, res.isExactTable ? 'Exact Official PDF Rate Table' : 'Calibrated Modal Rate', 8.5, true, [21, 128, 61]);

    drawText(cmds, left + 10, y - 36, `Proposer Name: ${truncate(proposerName, 32)}`, 9.5, true, [15, 23, 42]);
    drawText(cmds, left + 290, y - 36, `Mobile / PIN: ${truncate(mobileOrPin, 24)}`, 9.5, false, [51, 65, 85]);
    drawText(cmds, left + 10, y - 52, `Selected Plan: ${truncate(res.plan.name, 42)}`, 9.5, true, [15, 23, 42]);
    drawText(cmds, left + 290, y - 52, `Entry Age: ${res.age} Yrs -> Maturity: ${res.maturityAge} Yrs`, 9.5, false, [51, 65, 85]);
    drawText(cmds, left + 10, y - 68, `Sum Assured: ${fmtRs(res.sumAssured)}`, 9.5, true, [15, 23, 42]);
    drawText(cmds, left + 290, y - 68, `Payment Mode: ${res.freqLabel} (${res.payingTerm} Yrs Pay / ${res.term} Yrs Cover)`, 9, false, [51, 65, 85]);

    // 3. Highlighted Premium & Benefit Strip
    y = 644;
    drawRect(cmds, left, y - 54, contentW, 54, [254, 249, 195], [245, 158, 11]);
    drawText(cmds, left + 12, y - 16, `NET ${String(res.freqLabel).toUpperCase()} PREMIUM`, 8.5, true, [146, 64, 14]);
    drawText(cmds, left + 12, y - 38, fmtRs(res.modalPayableYear1), 16, true, [185, 28, 28]);

    drawText(cmds, left + 195, y - 16, 'TOTAL BONUS (' + fmtRs(res.plan.bonusPer1000).replace('Rs. ', 'Rs.') + '/1k/yr)', 8.5, true, [22, 101, 52]);
    drawText(cmds, left + 195, y - 38, fmtRs(res.totalBonus), 14, true, [21, 128, 61]);

    drawTextRight(cmds, right - 12, y - 16, 'EST. MATURITY (SA + BONUS)', 8.5, true, [15, 23, 42]);
    drawTextRight(cmds, right - 12, y - 38, fmtRs(res.maturityBasePlusBonus), 14, true, [15, 23, 42]);

    // 4. Exact Calculation Breakdown Table
    y = 576;
    drawRect(cmds, left, y - 20, contentW, 20, [153, 27, 27], null);
    drawText(cmds, left + 10, y - 13.5, 'PREMIUM, REBATE & POLICY RULE BREAKDOWN', 9.5, true, [255, 255, 255]);

    const kvRows = [
      ['Official PDF Table Rate', sanitizeAscii(res.tableRateLabel)],
      ['Gross Modal Premium (' + res.freqLabel + ')', fmtRs(res.grossModal)],
      ['Sum Assured & Advance Rebate', '- ' + fmtRs(res.saRebateModal + res.advanceRebateAmount)],
      ['GST Component (Exempt from Sep 2025)', res.gstYear1 > 0 ? fmtRs(res.gstYear1) : 'Rs. 0 (0% GST)'],
      ['Annual Bonus Addition', fmtRs(res.annualBonus) + ' per Year'],
      ['Terminal Bonus (Term >= 20 Yrs)', res.terminalBonus > 0 ? fmtRs(res.terminalBonus) + ' (Total w/ TB: ' + fmtRs(res.totalWithTerminal) + ')' : 'Rs. 0 (Applicable if Term >= 20y)'],
      ['Total Premium Outgo Over Term', fmtRs(res.totalPremiumPaid) + ' (Net Gain: ' + fmtRs(res.netGain) + ')'],
      ['Medical Checkup & Loan / Surrender', truncate(res.medicalStatus + (res.plan.loanYears ? ' | Loan ' + res.plan.loanYears + 'y / Surr ' + res.plan.surrenderYears + 'y' : ''), 64)]
    ];

    let rowY = y - 20;
    kvRows.forEach((pair, idx) => {
      const rh = 18;
      rowY -= rh;
      drawRect(cmds, left, rowY, contentW, rh, idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252], [226, 232, 240]);
      drawText(cmds, left + 10, rowY + 5.5, pair[0], 8.5, false, [71, 85, 105]);
      drawTextRight(cmds, right - 10, rowY + 5.5, pair[1], 8.5, true, [15, 23, 42]);
    });

    // 5. All Maturity Ages Comparison Matrix (Dak Sewa Format) or Survival Schedule
    y = rowY - 14;
    const calcs = global.LuckyCalculators;
    const matrix = (res.plan.modeType === 'maturityAge' && calcs && calcs.getMaturityMatrix)
      ? calcs.getMaturityMatrix(res.plan.id, res.age, res.sumAssured, res.freqKey || 'yearly', res.gstYear1 > 0)
      : [];

    if (matrix.length > 0) {
      drawRect(cmds, left, y - 20, contentW, 20, [30, 41, 59], null);
      drawText(cmds, left + 10, y - 13.5, `DAK SEWA QUOTATION MATRIX - ALL MATURITY AGES (${String(res.freqLabel).toUpperCase()})`, 9, true, [255, 255, 255]);

      const cols = [left + 8, left + 60, left + 108, left + 180, left + 245, left + 315, left + 395, right - 8];
      let ty = y - 38;
      drawRect(cmds, left, ty, contentW, 18, [241, 245, 249], [203, 213, 225]);
      drawText(cmds, cols[0], ty + 5.5, 'Mat Age', 8, true, [15, 23, 42]);
      drawText(cmds, cols[1], ty + 5.5, 'Term', 8, true, [15, 23, 42]);
      drawText(cmds, cols[2], ty + 5.5, 'Gross Prem', 8, true, [15, 23, 42]);
      drawText(cmds, cols[3], ty + 5.5, 'Rebate', 8, true, [15, 23, 42]);
      drawText(cmds, cols[4], ty + 5.5, 'Net Prem', 8, true, [15, 23, 42]);
      drawText(cmds, cols[5], ty + 5.5, 'Total Bonus', 8, true, [15, 23, 42]);
      drawTextRight(cmds, cols[7], ty + 5.5, 'Est. Maturity', 8, true, [15, 23, 42]);

      matrix.forEach((m, idx) => {
        ty -= 18;
        const isSel = m.maturityAge === res.maturityAge;
        const bg = isSel ? [254, 242, 242] : (idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252]);
        drawRect(cmds, left, ty, contentW, 18, bg, [226, 232, 240]);
        const cTxt = isSel ? [185, 28, 28] : [15, 23, 42];
        drawText(cmds, cols[0], ty + 5.5, `${m.maturityAge} yrs${isSel ? ' *' : ''}`, 8.2, isSel, cTxt);
        drawText(cmds, cols[1], ty + 5.5, `${m.term} y`, 8.2, isSel, cTxt);
        drawText(cmds, cols[2], ty + 5.5, fmtRs(m.grossModal), 8.2, false, [51, 65, 85]);
        drawText(cmds, cols[3], ty + 5.5, '-' + fmtRs(m.saRebateModal + m.advanceRebateAmount), 8.2, false, [21, 128, 61]);
        drawText(cmds, cols[4], ty + 5.5, fmtRs(m.modalPayableYear1), 8.2, true, cTxt);
        drawText(cmds, cols[5], ty + 5.5, fmtRs(m.totalBonus), 8.2, false, [21, 128, 61]);
        drawTextRight(cmds, cols[7], ty + 5.5, fmtRs(m.maturityBasePlusBonus), 8.2, true, cTxt);
      });
      y = ty - 10;
    } else if (res.survivalBenefits && res.survivalBenefits.length > 0) {
      drawRect(cmds, left, y - 20, contentW, 20, [30, 41, 59], null);
      drawText(cmds, left + 10, y - 13.5, 'MONEY-BACK SURVIVAL PAYOUT SCHEDULE', 9, true, [255, 255, 255]);
      let ty = y - 20;
      res.survivalBenefits.forEach((sb, idx) => {
        ty -= 18;
        drawRect(cmds, left, ty, contentW, 18, idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252], [226, 232, 240]);
        drawText(cmds, left + 10, ty + 5.5, `Policy Year ${sb.year}`, 8.5, true, [15, 23, 42]);
        drawText(cmds, left + 120, ty + 5.5, sb.label, 8.5, false, [51, 65, 85]);
        drawTextRight(cmds, right - 10, ty + 5.5, fmtRs(sb.amount), 8.5, true, [21, 128, 61]);
      });
      y = ty - 10;
    }

    // 6. Advisor Contact Banner & Disclaimer at bottom
    drawAdvisorFooter(
      cmds, left, contentW, adv,
      'Note: Indicative proposal based on official India Post PLI/RPLI PDF rate tables. Final acceptance & medical norms apply per DoP rules.'
    );

    const bytes = compilePdfBytes(cmds);
    return { bytes, fileName: `Lucky_Info_${res.plan.id}_Age${res.age}_${quoteRef}.pdf` };
  }

  function buildComparePdfBytes(opts) {
    const list = (opts.list || []).slice().sort((a, b) => b.irr - a.irr);
    const age = Number(opts.age) || 32;
    const term = Number(opts.term) || 28;
    const sumAssured = Number(opts.sumAssured) || 500000;
    const legacyGst = Boolean(opts.includeLegacyGst);
    const cmpRef = opts.quoteRef || ('LICMP-' + String(Date.now()).slice(-6));
    const dateStr = opts.dateStr || new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const adv = getAdvisor();

    const cmds = [];
    const pageW = 595;
    const left = 30;
    const right = 565;
    const contentW = right - left;

    drawBanner(
      cmds, pageW, left, right,
      'INDIA POST - LUCKY INFO',
      'India Post (PLI / RPLI) vs LIC & Private Insurers Comparison Report',
      legacyGst ? 'Pre-Sep 2025 GST Included (4.5% / 2.25%)' : '0% GST Exempt Mode | Sorted by Net IRR',
      cmpRef, dateStr
    );

    // Parameters Summary Box
    let y = 738;
    drawRect(cmds, left, y - 46, contentW, 46, [248, 250, 252], [203, 213, 225]);
    drawText(cmds, left + 10, y - 16, `Comparison Input: Entry Age ${age} Yrs | Policy Term ${term} Yrs | Maturity Age ${age + term} Yrs`, 9.5, true, [15, 23, 42]);
    drawText(cmds, left + 10, y - 34, `Sum Assured: ${fmtRs(sumAssured)} | Tax Regime: ${legacyGst ? 'Legacy GST (4.5% Yr1 / 2.25% Ren)' : '0% GST on Individual Life Insurance'}`, 9, false, [51, 65, 85]);

    // Winner Highlights Strip
    if (list.length > 0) {
      const bestIrr = list[0];
      const lowestPrem = list.slice().sort((a, b) => a.annualPremium - b.annualPremium)[0];
      const highestBonus = list.slice().sort((a, b) => b.bonusRate - a.bonusRate)[0];
      y = 680;
      drawRect(cmds, left, y - 48, contentW, 48, [254, 249, 195], [245, 158, 11]);
      drawText(cmds, left + 10, y - 15, 'LOWEST ANNUAL PREMIUM', 8, true, [146, 64, 14]);
      drawText(cmds, left + 10, y - 34, `${truncate(lowestPrem.insurer, 16)} (${fmtRs(lowestPrem.annualPremium)})`, 10, true, [21, 128, 61]);

      drawText(cmds, left + 195, y - 15, 'HIGHEST BONUS RATE', 8, true, [146, 64, 14]);
      drawText(cmds, left + 195, y - 34, `${truncate(highestBonus.insurer, 16)} (Rs. ${highestBonus.bonusRate}/1k)`, 10, true, [185, 28, 28]);

      drawTextRight(cmds, right - 10, y - 15, 'BEST NET IRR RETURN', 8, true, [146, 64, 14]);
      drawTextRight(cmds, right - 10, y - 34, `${truncate(bestIrr.insurer, 16)} (${bestIrr.irr.toFixed(2)}%)`, 10, true, [29, 78, 216]);
    }

    // Side-by-Side Table
    y = 618;
    drawRect(cmds, left, y - 20, contentW, 20, [153, 27, 27], null);
    drawText(cmds, left + 10, y - 13.5, 'SIDE-BY-SIDE INSURER FINANCIAL COMPARISON', 9.5, true, [255, 255, 255]);

    const cX = [left + 6, left + 150, left + 225, left + 272, left + 332, left + 408, left + 478, right - 6];
    let ty = y - 40;
    drawRect(cmds, left, ty, contentW, 20, [241, 245, 249], [203, 213, 225]);
    drawText(cmds, cX[0], ty + 6.5, 'Insurer & Plan', 8, true, [15, 23, 42]);
    drawText(cmds, cX[1], ty + 6.5, 'Annual Prem', 8, true, [15, 23, 42]);
    drawText(cmds, cX[2], ty + 6.5, 'Pay', 8, true, [15, 23, 42]);
    drawText(cmds, cX[3], ty + 6.5, 'Bonus/1k', 8, true, [15, 23, 42]);
    drawText(cmds, cX[4], ty + 6.5, 'Maturity', 8, true, [15, 23, 42]);
    drawText(cmds, cX[5], ty + 6.5, 'Net Gain', 8, true, [15, 23, 42]);
    drawText(cmds, cX[6], ty + 6.5, 'IRR', 8, true, [15, 23, 42]);
    drawTextRight(cmds, cX[7], ty + 6.5, 'CSR', 8, true, [15, 23, 42]);

    list.forEach((r, idx) => {
      const rh = 24;
      ty -= rh;
      if (ty < 120) return;
      const isPost = r.id && (r.id.startsWith('pli') || r.id.startsWith('rpli'));
      const bg = isPost ? [254, 242, 242] : (idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252]);
      drawRect(cmds, left, ty, contentW, rh, bg, [226, 232, 240]);
      const mainClr = isPost ? [185, 28, 28] : [15, 23, 42];
      drawText(cmds, cX[0], ty + 13.5, truncate(r.insurer, 24), 8.2, true, mainClr);
      drawText(cmds, cX[0], ty + 4.5, truncate(r.plan, 28), 7, false, [100, 116, 139]);
      drawText(cmds, cX[1], ty + 9, fmtRs(r.annualPremium), 8, true, mainClr);
      drawText(cmds, cX[2], ty + 9, `${r.payingYears}y`, 8, false, [51, 65, 85]);
      drawText(cmds, cX[3], ty + 9, `Rs. ${r.bonusRate}`, 8, true, [21, 128, 61]);
      drawText(cmds, cX[4], ty + 9, fmtRs(r.maturity), 8, true, [15, 23, 42]);
      drawText(cmds, cX[5], ty + 9, fmtRs(r.netGain), 8, false, [21, 128, 61]);
      drawText(cmds, cX[6], ty + 9, `${r.irr.toFixed(2)}%`, 8, true, [29, 78, 216]);
      drawTextRight(cmds, cX[7], ty + 9, truncate(r.csr || '-', 10), 7.8, false, [51, 65, 85]);
    });

    // Total Outgo Summary & Policy Details Matrix
    const noteY = ty - 28;
    if (noteY > 110 && list.length > 0) {
      const pliRow = list.find((x) => x.id === 'pli_santosh') || list[0];
      drawRect(cmds, left, noteY, contentW, 20, [241, 245, 249], [203, 213, 225]);
      drawText(
        cmds, left + 10, noteY + 6.5,
        `${truncate(pliRow.insurer, 22)} Summary: Total Paid ${fmtRs(pliRow.totalPaid)} | Projected Bonus ${fmtRs(pliRow.projectedBonus)} | Sovereign Govt Guarantee`,
        8, true, [15, 23, 42]
      );

      let detY = noteY - 26;
      if (detY > 135) {
        drawRect(cmds, left, detY, contentW, 18, [30, 41, 59], null);
        drawText(cmds, left + 10, detY + 5.5, 'TOTAL PREMIUM PAID, ELIGIBILITY & BONUS HIGHLIGHTS', 8.5, true, [255, 255, 255]);
        list.forEach((r, idx) => {
          detY -= 18;
          if (detY < 108) return;
          drawRect(cmds, left, detY, contentW, 18, idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252], [226, 232, 240]);
          drawText(cmds, left + 8, detY + 5.5, truncate(r.insurer, 20), 7.8, true, [15, 23, 42]);
          drawText(cmds, left + 118, detY + 5.5, `Paid: ${fmtRs(r.totalPaid)}`, 7.8, false, [51, 65, 85]);
          drawText(cmds, left + 225, detY + 5.5, truncate(r.eligibility || '-', 32), 7.5, false, [71, 85, 105]);
          drawTextRight(cmds, right - 8, detY + 5.5, truncate(r.terminalBonusNote || r.taxBenefit || '-', 30), 7.5, false, [21, 128, 61]);
        });
      }
    }

    drawAdvisorFooter(
      cmds, left, contentW, adv,
      'Note: PLI/RPLI rates use official India Post PDF tables; LIC & private insurers use published FY 2024-25 bonus & IRR benchmarks.'
    );

    const bytes = compilePdfBytes(cmds);
    return { bytes, fileName: `Lucky_Info_Insurer_Compare_Age${age}_Term${term}_${cmpRef}.pdf` };
  }

  function uint8ToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function emitPdfDownload(bytes, fileName) {
    if (global.AndroidPdf && typeof global.AndroidPdf.savePdf === 'function') {
      global.AndroidPdf.savePdf(uint8ToBase64(bytes), fileName);
      return fileName;
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
    return fileName;
  }

  function emitPdfShare(bytes, fileName, shareTitle) {
    if (global.AndroidPdf && typeof global.AndroidPdf.sharePdf === 'function') {
      global.AndroidPdf.sharePdf(uint8ToBase64(bytes), fileName);
      return fileName;
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const file = typeof File === 'function' ? new File([blob], fileName, { type: 'application/pdf' }) : null;
    if (navigator.share && file && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      navigator.share({ files: [file], title: shareTitle }).catch(() => {
        emitPdfDownload(bytes, fileName);
      });
      return fileName;
    }
    return emitPdfDownload(bytes, fileName);
  }

  function downloadQuotePdf(opts) {
    const { bytes, fileName } = buildQuotePdfBytes(opts);
    return emitPdfDownload(bytes, fileName);
  }

  function shareQuotePdf(opts) {
    const { bytes, fileName } = buildQuotePdfBytes(opts);
    return emitPdfShare(bytes, fileName, 'Lucky Info - PLI/RPLI Quotation');
  }

  function downloadComparePdf(opts) {
    const { bytes, fileName } = buildComparePdfBytes(opts);
    return emitPdfDownload(bytes, fileName);
  }

  function shareComparePdf(opts) {
    const { bytes, fileName } = buildComparePdfBytes(opts);
    return emitPdfShare(bytes, fileName, 'Lucky Info - PLI vs LIC & Private Comparison');
  }

  global.LuckyPdf = {
    buildQuotePdfBytes,
    buildComparePdfBytes,
    downloadQuotePdf,
    shareQuotePdf,
    downloadComparePdf,
    shareComparePdf
  };
})(window);
