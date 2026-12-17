# IRS Form 8846 (IRC § 45B) FICA Tip Credit Workpaper Engine

100% client-side, zero-backend IRS Form 8846 workpaper generator for Food & Beverage (`$5.15/hr`) and Beauty Services (`$7.25/hr`, OBBBA P.L. 119-21 § 70201(e)).

- **Production:** https://fica.i4bc.com
- **Support:** support@i4bc.com

## Features
- **Zero-Backend Client-Side Processing:** CSV/XLSX parsing (`papaparse`, `xlsx`) and 4-tab `.xlsx` workpaper generation run strictly in the browser.
- **Monthly Per-Employee Grouping:** Groups strictly by `(employee_key, YYYY-MM)` and quantifies any delta vs. naive annual aggregate calculations.
- **Cumulative OASDI Wage Base Splitting:** Tracks YTD FICA compensation against `$176,100` (2025), `$184,500` (2026), and `$192,300` (2027) and flags Form 8846 Line 4.
- **4 Payroll Presets:** Square Payroll (with Shifts Timecards merger), Gusto, ADP RUN, and Toast Payroll (with BOH department exclusion).
- **IRC § 45B(c) Memo:** Ready for UltraTax CS, Drake Tax, Lacerte, and ProConnect.

## Development
```bash
npm install
npm test
npm run build
```
