import type { Metadata } from "next";
import type { PayrollPresetId } from "./presets";
import type { ServiceType, TaxYear } from "./ficaEngine";

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoSectionItem {
  heading: string;
  body: string[];
}

export interface SeoRouteConfig {
  slug: string; // "" for root, or "beauty-salon-fica-tip-credit-calculator"
  path: string; // "/" or "/beauty-salon-fica-tip-credit-calculator/"
  shortNavTitle: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  initialPreset: PayrollPresetId;
  initialServiceType: ServiceType;
  initialTaxYear: TaxYear;
  sections: SeoSectionItem[];
  faqs: SeoFaqItem[];
}

export const SEO_ROUTES: SeoRouteConfig[] = [
  {
    slug: "",
    path: "/",
    shortNavTitle: "Form 8846 Workpaper Engine",
    title: "IRS Form 8846 FICA Tip Credit Workpaper Engine (2025–2027) | Proiek LLC",
    description:
      "100% client-side IRS Form 8846 (IRC § 45B) FICA Tip Credit calculator & 4-tab Excel workpaper engine. Supports Restaurants ($5.15/hr), Beauty Salons ($7.25/hr), Square, ADP, Gusto & Toast.",
    h1: "IRS Form 8846 (IRC § 45B) FICA Tip Credit Workpaper Engine",
    subtitle:
      "Deterministic monthly employee-by-employee reconciliation, cumulative OASDI wage base cap splitting ($184,500 for 2026), IRC § 45B(c) adjustment memo, and audit-ready 4-tab .xlsx export.",
    initialPreset: "square",
    initialServiceType: "food_bev",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Why Monthly Per-Employee Grouping Is Mandatory Under IRC § 45B",
        body: [
          "IRS Form 8846 computes the Credit for Employer Social Security and Medicare Taxes Paid on Certain Employee Tips (IRC § 45B). Employers cannot aggregate wages and hours across an entire tax year: each employee's tipped hours and cash wages (excluding tips) must be reconciled against the applicable statutory minimum wage floor on a pay-period or monthly basis.",
          "If an employee's cash wages fall below the statutory floor in a slower month, tips up to that monthly shortfall are non-creditable (Form 8846 Line 2), even if the employee earned well above the floor in peak months. This engine groups rows strictly by (Employee, YYYY-MM) and automatically quantifies the audit delta against naive annual calculations.",
        ],
      },
      {
        heading: "Dual Minimum Wage Floors & 2025–2027 OASDI Wage Base Caps",
        body: [
          "Under IRC § 45B(b)(1)(B), food and beverage establishments use the frozen $5.15/hr federal minimum wage rate in effect on January 1, 2007, regardless of higher state or municipal minimum wages. Under the One Big Beautiful Bill Act (OBBBA, P.L. 119-21, § 70201(e)), barbering, hair care, nail care, esthetics, and body/spa treatments are eligible for tax years beginning after December 31, 2024, subject to the current $7.25/hr FLSA minimum wage floor.",
          "Creditable tips (Line 3) are multiplied by 7.65% (6.20% Social Security + 1.45% Medicare) up to the employee's cumulative YTD OASDI cap ($176,100 in 2025; $184,500 in 2026; $192,300 in 2027), and 1.45% (Medicare only) above the cap.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does my payroll CSV ever leave my browser?",
        answer:
          "No. All CSV/XLSX parsing, monthly employee grouping, OASDI cap splitting, and Excel workpaper generation run 100% locally in your browser using JavaScript. Zero payroll data or employee PII is transmitted to any server.",
      },
      {
        question: "Why does the engine use $5.15/hr for restaurants and $7.25/hr for beauty salons?",
        answer:
          "IRC § 45B(b)(1)(B) freezes the food and beverage floor at the Jan 1, 2007 minimum wage ($5.15/hr). OBBBA P.L. 119-21 § 70201(e) expanded § 45B to beauty services for tax years beginning after Dec 31, 2024, using the current FLSA minimum wage ($7.25/hr). Both rates are editable in the Statutory Assumptions panel.",
      },
      {
        question: "What happens if an employee's wages and tips exceed the $184,500 Social Security cap in 2026?",
        answer:
          "Creditable tips above the $184,500 OASDI wage base are only subject to the 1.45% employer Medicare tax, not the 6.20% Social Security tax. The engine tracks cumulative YTD compensation per employee across months 01–12, splits the credit at 7.65% vs 1.45%, and flags the mandatory Form 8846 Line 4 checkbox.",
      },
    ],
  },
  {
    slug: "beauty-salon-fica-tip-credit-calculator",
    path: "/beauty-salon-fica-tip-credit-calculator/",
    shortNavTitle: "Beauty Salon FICA Tip Credit",
    title: "Beauty Salon & Spa FICA Tip Credit Calculator (OBBBA $7.25/hr) | Form 8846",
    description:
      "Calculate IRS Form 8846 FICA Tip Credit for hair salons, barbershops, nail salons, esthetics, and spas under OBBBA P.L. 119-21 ($7.25/hr floor). Includes 2025 amended return guidance.",
    h1: "Beauty Salon, Barbershop & Spa FICA Tip Credit Calculator (Form 8846)",
    subtitle:
      "Pre-configured for Beauty Services ($7.25/hr FLSA floor under OBBBA P.L. 119-21 § 70201(e)). Covers hair care, barbering, nail care, esthetics, and body/spa treatments.",
    initialPreset: "square",
    initialServiceType: "beauty",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Permanent § 45B Expansion for Beauty & Personal Care Establishments",
        body: [
          "For tax years beginning after December 31, 2024, OBBBA (P.L. 119-21, § 70201(e)) expanded the IRC § 45B FICA Tip Credit beyond food and beverage establishments to include barbering, hair care, nail care, esthetics, and body and spa treatments where tipping is customary.",
          "Unlike food and beverage establishments ($5.15/hr), beauty service employers apply the current $7.25/hr federal minimum wage floor when calculating non-creditable tips on Form 8846 Line 2.",
        ],
      },
      {
        heading: "2025 Amended Return Opportunity & IRC § 224 Interaction",
        body: [
          "Salons that filed 2025 income tax returns without claiming Form 8846 generally have a 3-year window to file an amended return (Form 1120-X, Form 1065-X, or Form 1040-X) to claim the credit, subject to the corresponding IRC § 45B(c) wage/FICA deduction reduction.",
          "Additionally, the employee 'No Tax on Tips' income tax deduction (IRC § 224) applies only to the employee's federal income tax return and does NOT reduce or eliminate the employer's FICA tax liability or IRC § 45B credit.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which beauty businesses qualify for Form 8846 in 2025 and 2026?",
        answer:
          "Establishments providing barbering, hair care, nail care, esthetics, and body or spa treatments where tipping by customers is customary qualify for tax years beginning after December 31, 2024.",
      },
      {
        question: "Does the $7.25/hr floor change if my state minimum wage is $15/hr?",
        answer:
          "No. Form 8846 uses the federal FLSA minimum wage ($7.25/hr for beauty services), not state or local minimum wages. Any cash wages paid above $7.25/hr help ensure 100% of reported FICA tips are creditable.",
      },
    ],
  },
  {
    slug: "square-payroll-form-8846-workpaper",
    path: "/square-payroll-form-8846-workpaper/",
    shortNavTitle: "Square Payroll Form 8846",
    title: "Square Payroll Form 8846 Workpaper & Timecards Merger (2026)",
    description:
      "Generate an audit-ready IRS Form 8846 workpaper from Square Payroll Details CSV/XLSX and optionally merge Square Shifts Timecards hours in-browser.",
    h1: "Square Payroll IRS Form 8846 Workpaper Generator",
    subtitle:
      "Pre-configured for Square Payroll Details CSV/XLSX exports, with an optional secondary dropzone to merge Square Shifts Timecards hours by Team Member + Date.",
    initialPreset: "square",
    initialServiceType: "beauty",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Solving Square Payroll's Missing Native Form 8846 Report",
        body: [
          "Square Payroll does not generate a native IRS Form 8846 FICA Tip Credit report. To reconcile Square data for your CPA, export Payroll Details (CSV or XLSX) from Square Dashboard -> Reports -> Payroll Details.",
          "If salaried or commission-based stylists/servers are missing hours on the Payroll Details export, upload your Square Shifts Timecards CSV in the secondary dropzone below—the engine merges Paid Hours by Team Member and Date strictly in your browser.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which Square Payroll columns are mapped automatically?",
        answer:
          "Team Member, Pay Date, Regular Hours + Overtime Hours, Regular Pay (or Total Pay), Cash Tips, and Credit Card Tips are mapped automatically into the 7-column Form 8846 schema.",
      },
      {
        question: "Can I use Square Payroll for both restaurants ($5.15) and salons ($7.25)?",
        answer:
          "Yes. Toggle the Service Category selector between Food & Beverage ($5.15/hr) and Beauty Services ($7.25/hr), or override individual employees in the workpaper table.",
      },
    ],
  },
  {
    slug: "adp-run-form-8846-csv-calculator",
    path: "/adp-run-form-8846-csv-calculator/",
    shortNavTitle: "ADP RUN Form 8846",
    title: "ADP RUN & Workforce Now Form 8846 CSV Calculator (2026)",
    description:
      "Convert ADP RUN Payroll Summary CSV/XLSX exports into a compliant monthly IRS Form 8846 FICA Tip Credit workpaper with $184,500 OASDI cap splitting.",
    h1: "ADP RUN / Workforce Now Form 8846 CSV Calculator",
    subtitle:
      "Pre-configured for ADP RUN Payroll Summary exports (Employee Name / File #, Payroll Check Date, Reg Hours + O/T Hours, Reg Earnings, Cash Tips, CC Tips).",
    initialPreset: "adp",
    initialServiceType: "food_bev",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Mapping ADP RUN Payroll Summary Exports for Form 8846",
        body: [
          "Export your Payroll Summary or Wage & Hour Report from ADP RUN or ADP Workforce Now as CSV or XLSX. Ensure Payroll Check Date is included so the engine can group compensation by check month (YYYY-MM) rather than pay-period start date.",
          "For high-earning servers, bartenders, or sommeliers whose cumulative compensation exceeds the $184,500 OASDI cap in 2026, the engine automatically splits creditable tips between 7.65% and 1.45% and prepares the mandatory Line 4 attachment.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I use Pay Period End Date or Payroll Check Date?",
        answer:
          "Always use Payroll Check Date (constructive receipt / FICA taxability date). Form 8846 reconciles employer FICA taxes paid or incurred during the tax year.",
      },
    ],
  },
  {
    slug: "gusto-salon-fica-tip-credit-2026",
    path: "/gusto-salon-fica-tip-credit-2026/",
    shortNavTitle: "Gusto Salon Form 8846",
    title: "Gusto Salon & Restaurant Form 8846 FICA Tip Credit Calculator (2026)",
    description:
      "Calculate Form 8846 FICA Tip Credit from Gusto Payroll Journal CSVs for beauty salons ($7.25/hr) and restaurants ($5.15/hr).",
    h1: "Gusto Payroll Form 8846 FICA Tip Credit Calculator (2026)",
    subtitle:
      "Pre-configured for Gusto Payroll Journal CSV exports and Beauty Services ($7.25/hr OBBBA floor), addressing Gusto's documentation lag for non-restaurant establishments.",
    initialPreset: "gusto",
    initialServiceType: "beauty",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Using Gusto Payroll Journal CSVs for Beauty Salons & Restaurants",
        body: [
          "While Gusto provides basic restaurant tip credit summaries, beauty salons, barbershops, and spas newly eligible under OBBBA P.L. 119-21 often need an independent CPA-ready workpaper applying the $7.25/hr statutory floor.",
          "In Gusto, navigate to Reports -> Payroll Journal, select your tax year date range, export to CSV, and drop the file below. Regular Earnings, Cash Tips, Paycheck Tips, and Regular + Overtime Hours map automatically.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Gusto's Paycheck Tips column map to reported FICA tips?",
        answer:
          "Yes. The Gusto preset sums Cash Tips and Paycheck Tips into reported_fica_tips for each employee-month.",
      },
    ],
  },
  {
    slug: "515-vs-725-fica-tip-credit-rule",
    path: "/515-vs-725-fica-tip-credit-rule/",
    shortNavTitle: "$5.15 vs $7.25 Rule",
    title: "$5.15 vs $7.25 FICA Tip Credit Rule (IRC § 45B & OBBBA)",
    description:
      "Technical CPA breakdown of the $5.15/hr food & beverage floor vs $7.25/hr beauty services floor on IRS Form 8846, and how much money restaurants lose if $7.25 is misapplied.",
    h1: "$5.15/hr vs. $7.25/hr Form 8846 Minimum Wage Floor Rule",
    subtitle:
      "Technical comparison of IRC § 45B(b)(1)(B) ($5.15/hr frozen 2007 rate for food & beverage) vs. OBBBA P.L. 119-21 § 70201(e) ($7.25/hr FLSA rate for beauty services).",
    initialPreset: "custom",
    initialServiceType: "food_bev",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "The $2.10/hr Difference and Why It Matters",
        body: [
          "Congress froze the food and beverage minimum wage floor for IRC § 45B at $5.15/hr (the federal minimum wage in effect on January 1, 2007). When OBBBA (P.L. 119-21) expanded § 45B to barbering, hair care, nail care, esthetics, and spa services for tax years beginning after December 31, 2024, it applied the current $7.25/hr FLSA minimum wage.",
          "If a restaurant erroneously uses $7.25/hr instead of $5.15/hr (for example, due to confusion with IRS webpage summaries), every tipped hour with cash wages below $7.25 loses up to $2.10/hr of creditable tips—reducing the employer's Form 8846 credit by $0.16065 per hour.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can a restaurant ever use $7.25/hr or a salon ever use $5.15/hr?",
        answer:
          "No. Food and beverage establishments must use $5.15/hr under IRC § 45B(b)(1)(B), while newly eligible beauty service establishments must use $7.25/hr under OBBBA P.L. 119-21 § 70201(e). Our diagnostic panel automatically shows the exact dollar delta between both rates.",
      },
    ],
  },
  {
    slug: "oasdi-cap-184500-form-8846-line-4",
    path: "/oasdi-cap-184500-form-8846-line-4/",
    shortNavTitle: "OASDI Cap $184,500",
    title: "OASDI Wage Base Cap ($184,500) & Form 8846 Line 4 Split Guide",
    description:
      "CPA guide to the 2026 $184,500 Social Security wage base cap ($176,100 in 2025; $192,300 in 2027) on IRS Form 8846 Line 4, splitting 7.65% vs 1.45%.",
    h1: "OASDI Cap ($184,500 in 2026) & Form 8846 Line 4 Splitting",
    subtitle:
      "How to track cumulative YTD FICA wages per employee across months 01–12, split creditable tips at 7.65% vs. 1.45%, and complete the mandatory Form 8846 Line 4 checkbox.",
    initialPreset: "adp",
    initialServiceType: "food_bev",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Official SSA OASDI Caps: 2025 ($176,100), 2026 ($184,500), 2027 ($192,300)",
        body: [
          "Once an employee's cumulative FICA-taxable wages and tips reach the annual OASDI wage base ($184,500 for 2026), the 6.20% employer Social Security tax stops. Additional creditable tips are only subject to the 1.45% employer Medicare tax.",
          "Note that the 0.9% Additional Medicare Tax on wages over $200,000 is an employee-only withholding tax and NEVER increases the employer's IRC § 45B credit. When any employee exceeds the OASDI cap, you must check the box on Form 8846 Line 4 and attach a supporting computation schedule—provided automatically by our 4-tab Excel export.",
        ],
      },
    ],
    faqs: [
      {
        question: "What happens if an employee crosses $184,500 mid-year in October?",
        answer:
          "In the crossover month, only the portion of creditable tips up to the remaining OASDI cap room is multiplied by 7.65%; the excess is multiplied by 1.45%. Months 11 and 12 are multiplied entirely by 1.45%.",
      },
    ],
  },
  {
    slug: "section-45b-c-wage-deduction-adjustment",
    path: "/section-45b-c-wage-deduction-adjustment/",
    shortNavTitle: "IRC § 45B(c) Adjustment",
    title: "IRC § 45B(c) Wage & FICA Deduction Adjustment Guide (UltraTax, Drake, Lacerte)",
    description:
      "How to record the mandatory IRC § 45B(c) payroll tax deduction reduction equal to Form 8846 Line 4 in UltraTax CS, Drake Tax, Lacerte, and ProConnect.",
    h1: "IRC § 45B(c) Wage / FICA Deduction Reduction Guide",
    subtitle:
      "No double-dipping: under IRC § 45B(c), the employer's income tax deduction for FICA taxes must be reduced dollar-for-dollar by the Form 8846 Line 4 credit.",
    initialPreset: "custom",
    initialServiceType: "food_bev",
    initialTaxYear: 2026,
    sections: [
      {
        heading: "Mandatory Dollar-for-Dollar Deduction Disallowance",
        body: [
          "IRC § 45B(c) prohibits claiming both an income tax deduction and a general business credit for the same employer FICA taxes. Consequently, the employer's deductible payroll tax / FICA expense on Form 1120, 1120-S, 1065, or Schedule C must be reduced by the exact amount of Form 8846 Line 4.",
          "Our engine generates a copyable § 45B(c) journal entry and software-specific M-1 / screen instructions for UltraTax CS, Drake Tax, Lacerte, and ProConnect, plus includes a dedicated Sec_45Bc_Journal_Entry tab in the .xlsx download.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does the § 45B(c) adjustment equal Line 4 even if the credit is carried forward?",
        answer:
          "Yes, the deduction reduction applies in the tax year the credit is determined on Form 8846 Line 4 (before any Form 3800 general business credit limitation or carryforward), unless the taxpayer elects not to claim the credit under § 45B(d).",
      },
    ],
  },
];

export function getSeoRoute(slug: string): SeoRouteConfig {
  return SEO_ROUTES.find((r) => r.slug === slug) || SEO_ROUTES[0];
}

export function buildNextMetadata(route: SeoRouteConfig): Metadata {
  const canonicalUrl = `https://fica.i4bc.com${route.path}`;
  return {
    title: route.title,
    description: route.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: route.title,
      description: route.description,
      url: canonicalUrl,
      siteName: "Form 8846 Workpaper Engine | Proiek LLC",
      type: "website",
    },
  };
}
