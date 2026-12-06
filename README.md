# Lucky Info

An open-source, zero-dependency web application focused exclusively on **India Post Small Savings Schemes (POSB)**, **Postal Life Insurance (PLI & RPLI)**, and a side-by-side **Life Insurance Comparison** against **LIC** and major **Private Insurers** (SBI Life, HDFC Life, ICICI Prudential, Axis Max Life).

## Features

1. **Saving Schemes (POSB) — Exact Compounding & Payouts**
   - **SSY** (8.2% p.a. annual compounding, 15 yrs deposit / 21 yrs maturity)
   - **SCSS** (8.2% p.a. quarterly payout, 5 yrs, max ₹30 Lakh)
   - **NSC VIII Issue** (7.7% p.a. annual compounding, 5 yrs)
   - **KVP** (7.5% p.a., doubles in 115 months / 9Y 7M)
   - **MSSC** (7.5% p.a. quarterly compounding, 2 yrs, max ₹2 Lakh)
   - **MIS** (7.4% p.a. monthly payout, 5 yrs, max ₹9L single / ₹15L joint)
   - **PPF** (7.1% p.a. annual compounding, 15+ yrs, max ₹1.5L/yr)
   - **Time Deposits** (1Y 6.9%, 2Y 7.0%, 3Y 7.1%, 5Y 7.5% — quarterly compounding paid annually)
   - **5-Year Recurring Deposit** (6.7% p.a. quarterly compounding)
   - **Post Office Savings Account** (4.0% p.a. simple interest)
   - Includes statutory min/max limit notices and year-by-year ledger schedules.

2. **PLI & RPLI Insurance Calculator**
   - Covers all 6 **PLI** plans (*Santosh, Suraksha, Suvidha, Sumangal, Yugal Suraksha, Bal Jeevan Bima*) and all 6 **RPLI** plans (*Gram Santosh, Gram Suraksha, Gram Suvidha, Gram Sumangal, Gram Priya, Gram Bal Jeevan Bima*).
   - Uses verified India Post tabular rates per ₹5,000 SA (ages 19–25 Santosh) and calibrated actuarial curves for other ages/plans, plus official bonus rates verified against the [Dak Bima Sewa Portal](https://ims.indiapost.gov.in/plicustomerportal/home) and Directorate PDF (`PLI: ₹76/₹52/₹48`, `RPLI: ₹60/₹48/₹45`).
   - Applies official **Sum Assured Rebate** (`₹1/month per ₹20,000 SA` on EA/WLA/AEA), **Advance Payment Rebates** (PLI `1%` 6m / `2%` 12m; RPLI `0.5%` 3m / `1%` 6m / `2%` 12m), **Terminal Bonus** (`₹20 per ₹10,000 SA`, max `₹1,000` for terms ≥ 20 yrs), **Medical vs. Non-Medical limits**, **Money-Back Survival Payouts**, and **0% GST** on individual life insurance (effective 22 Sep 2025, with a pre-Sep 2025 GST toggle).

3. **Live Quote Generator**
   - Generates an instant, printable proposal quote using Date of Birth (Age Next Birthday), medical exam eligibility, rebates, maturity projection, and direct post office advisor contact.

4. **Life Insurance Comparison (India Post vs. LIC & Private Insurers)**
   - Compares **India Post PLI (Santosh)** and **RPLI (Gram Santosh)** against **LIC New Endowment (914)**, **LIC Jeevan Labh (936/736)**, **SBI Life Shubh Nivesh**, **HDFC Life Sanchay Par**, **ICICI Prudential Savings Suraksha**, and **Axis Max Life**.
   - Calculates annual/monthly premium, total outgo, bonus rate, projected maturity, annualized **IRR (%)**, IRDAI **Claim Settlement Ratio (CSR)**, and eligibility.

5. **Citizen Charter & Contact**
   - Official PLI/RPLI Citizen Charter service standards (15, 15, 10, 5, 15, 30, 90 days), portal announcements, policy rules (revival, late fee, loan/surrender, DigiLocker e-Bond), and local contact: **M. Lakshmipathi, Postal Assistant, Lankalakoderu SO (Cell: 8919009500)**.

## Running Locally

Open `index.html` directly in any modern browser — no Node.js, build step, or backend server required.

## Publishing to GitHub & GitHub Pages

```bash
git remote add origin https://github.com/<your-username>/lucky-info.git
git branch -M main
git push -u origin main
```

To host live for free, enable **Settings → Pages → Deploy from branch (`main` / `/root`)** in your GitHub repository.

## License

Released under the [MIT License](LICENSE).
