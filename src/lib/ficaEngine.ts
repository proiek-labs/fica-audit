export type ServiceType = "food_bev" | "beauty";
export type TaxYear = 2025 | 2026 | 2027;

export interface StatutoryParams {
  taxYear: TaxYear;
  defaultServiceType: ServiceType;
  foodBevFloorRate: number; // Default $5.15/hr (IRC § 45B(b)(1)(B))
  beautyFloorRate: number;  // Default $7.25/hr (OBBBA P.L. 119-21 § 70201(e))
  oasdiCap: number;         // 2025: $176,100 | 2026: $184,500 | 2027: $192,300
  ssRate: number;           // Default 0.062 (6.20%)
  medicareRate: number;     // Default 0.0145 (1.45%)
}

export const OFFICIAL_OASDI_CAPS: Record<TaxYear, number> = {
  2025: 176100,
  2026: 184500,
  2027: 192300,
};

export function getDefaultStatutoryParams(
  taxYear: TaxYear = 2026,
  defaultServiceType: ServiceType = "food_bev"
): StatutoryParams {
  return {
    taxYear,
    defaultServiceType,
    foodBevFloorRate: 5.15,
    beautyFloorRate: 7.25,
    oasdiCap: OFFICIAL_OASDI_CAPS[taxYear],
    ssRate: 0.062,
    medicareRate: 0.0145,
  };
}

export interface NormalizedPayrollRow {
  employee_key: string;
  pay_date: string; // Raw or YYYY-MM-DD
  service_type?: ServiceType;
  tipped_hours: number;
  cash_wages_excl_tips: number;
  reported_fica_tips: number;
  other_ytd_wages?: number;
}

export interface EmployeeMonthWorkpaperRow {
  employee_key: string;
  month: string; // YYYY-MM
  service_type: ServiceType;
  tipped_hours: number;
  cash_wages_excl_tips: number;
  reported_fica_tips: number;
  other_ytd_wages: number;
  floor_rate: number;
  min_wage_required: number;
  monthly_shortfall: number;
  line2_non_creditable: number;
  line3_creditable_tips: number;
  ytd_fica_wages_before_creditable: number;
  ytd_fica_wages_after_all: number;
  tips_under_oasdi_cap: number;
  tips_over_oasdi_cap: number;
  monthly_credit: number;
}

export interface Form8846Summary {
  line1_total_tips: number;
  line2_non_creditable_tips: number;
  line3_creditable_tips: number;
  line4_total_credit: number;
  line4_checkbox_over_ss_cap: boolean;
  sec_45bc_adjustment: number;
  total_tips_under_cap: number;
  total_tips_over_cap: number;
  employee_count: number;
  month_count: number;
}

export interface DiagnosticChecks {
  naive_annual_credit: number;
  monthly_vs_annual_delta: number; // naive_annual_credit - line4_total_credit
  credit_at_515: number;
  credit_at_725: number;
  floor_misapplication_delta: number; // credit_at_515 - credit_at_725
  service_charge_columns_detected: string[];
  show_2025_beauty_amended_banner: boolean;
  skipped_rows_count: number;
}

export interface FicaCalculationResult {
  params: StatutoryParams;
  summary: Form8846Summary;
  matrix: EmployeeMonthWorkpaperRow[];
  diagnostics: DiagnosticChecks;
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

/**
 * Parses a date string or Excel serial number into YYYY-MM.
 */
export function parsePayDateToMonth(raw: string | number | undefined | null): string | null {
  if (raw === undefined || raw === null) return null;
  const s = String(raw).trim();
  if (!s) return null;

  // Already YYYY-MM
  const ymMatch = s.match(/^(\d{4})-(\d{2})$/);
  if (ymMatch) {
    const m = parseInt(ymMatch[2], 10);
    if (m >= 1 && m <= 12) return `${ymMatch[1]}-${ymMatch[2]}`;
  }

  // YYYY-MM-DD or YYYY/MM/DD (with optional time)
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const year = isoMatch[1];
    const month = parseInt(isoMatch[2], 10);
    if (month >= 1 && month <= 12) {
      return `${year}-${String(month).padStart(2, "0")}`;
    }
  }

  // MM/DD/YYYY or MM-DD-YYYY
  const usMatch = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (usMatch) {
    const month = parseInt(usMatch[1], 10);
    const year = usMatch[3];
    if (month >= 1 && month <= 12) {
      return `${year}-${String(month).padStart(2, "0")}`;
    }
  }

  // Excel serial number (e.g. 46023)
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const serial = parseFloat(s);
    if (serial > 20000 && serial < 80000) {
      const utcDays = Math.floor(serial - 25569);
      const d = new Date(utcDays * 86400 * 1000);
      if (!isNaN(d.getTime())) {
        const y = d.getUTCFullYear();
        const m = String(d.getUTCMonth() + 1).padStart(2, "0");
        return `${y}-${m}`;
      }
    }
  }

  // Fallback Date.parse
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getUTCFullYear();
    const m = String(parsed.getUTCMonth() + 1).padStart(2, "0");
    if (y >= 1990 && y <= 2100) {
      return `${y}-${m}`;
    }
  }

  return null;
}

export function detectServiceChargeColumns(columnNames: string[]): string[] {
  const patterns = ["service charge", "service_charge", "auto grat", "auto_grat", "autograt", "gratuity"];
  return columnNames.filter((col) => {
    const lower = col.toLowerCase();
    return patterns.some((p) => lower.includes(p));
  });
}

function runCoreMatrix(
  rows: NormalizedPayrollRow[],
  params: StatutoryParams,
  overrideFloorRate?: number
): {
  matrix: EmployeeMonthWorkpaperRow[];
  skipped: number;
  byEmployee: Map<string, EmployeeMonthWorkpaperRow[]>;
} {
  interface AggregatedBucket {
    employee_key: string;
    month: string;
    service_type: ServiceType;
    tipped_hours: number;
    cash_wages_excl_tips: number;
    reported_fica_tips: number;
    other_ytd_wages: number;
  }

  const buckets = new Map<string, AggregatedBucket>();
  let skipped = 0;

  for (const row of rows) {
    const empKey = (row.employee_key || "").trim();
    const month = parsePayDateToMonth(row.pay_date);
    if (!empKey || !month) {
      skipped++;
      continue;
    }

    const key = `${empKey}|||${month}`;
    const existing = buckets.get(key);
    const serviceType: ServiceType = row.service_type || params.defaultServiceType;
    const hours = Number.isFinite(row.tipped_hours) ? Math.max(0, row.tipped_hours) : 0;
    const cashWages = Number.isFinite(row.cash_wages_excl_tips) ? Math.max(0, row.cash_wages_excl_tips) : 0;
    const tips = Number.isFinite(row.reported_fica_tips) ? Math.max(0, row.reported_fica_tips) : 0;
    const otherWages = Number.isFinite(row.other_ytd_wages) ? Math.max(0, row.other_ytd_wages || 0) : 0;

    if (existing) {
      existing.tipped_hours += hours;
      existing.cash_wages_excl_tips += cashWages;
      existing.reported_fica_tips += tips;
      existing.other_ytd_wages += otherWages;
    } else {
      buckets.set(key, {
        employee_key: empKey,
        month,
        service_type: serviceType,
        tipped_hours: hours,
        cash_wages_excl_tips: cashWages,
        reported_fica_tips: tips,
        other_ytd_wages: otherWages,
      });
    }
  }

  // Group by employee and sort months chronologically (01 -> 12)
  const empGroups = new Map<string, AggregatedBucket[]>();
  for (const b of buckets.values()) {
    const list = empGroups.get(b.employee_key) || [];
    list.push(b);
    empGroups.set(b.employee_key, list);
  }

  const combinedRate = params.ssRate + params.medicareRate;
  const matrix: EmployeeMonthWorkpaperRow[] = [];
  const byEmployee = new Map<string, EmployeeMonthWorkpaperRow[]>();

  const sortedEmpKeys = Array.from(empGroups.keys()).sort((a, b) => a.localeCompare(b));

  for (const empKey of sortedEmpKeys) {
    const empBuckets = empGroups.get(empKey)!;
    empBuckets.sort((a, b) => a.month.localeCompare(b.month));

    let ytdPriorTotalFica = 0;
    const empMatrixRows: EmployeeMonthWorkpaperRow[] = [];

    for (const b of empBuckets) {
      const floorRate =
        overrideFloorRate !== undefined
          ? overrideFloorRate
          : b.service_type === "beauty"
          ? params.beautyFloorRate
          : params.foodBevFloorRate;

      const tippedHours = round2(b.tipped_hours);
      const cashWages = round2(b.cash_wages_excl_tips);
      const reportedTips = round2(b.reported_fica_tips);
      const otherWages = round2(b.other_ytd_wages);

      const minWageRequired = round2(tippedHours * floorRate);
      const monthlyShortfall = round2(Math.max(0, minWageRequired - cashWages));
      const line2NonCreditable = round2(Math.min(reportedTips, monthlyShortfall));
      const line3CreditableTips = round2(Math.max(0, reportedTips - line2NonCreditable));

      const ytdBeforeCreditable = round2(
        ytdPriorTotalFica + cashWages + otherWages + line2NonCreditable
      );
      const remainingCapRoom = Math.max(0, params.oasdiCap - ytdBeforeCreditable);
      const tipsUnderCap = round2(Math.min(line3CreditableTips, remainingCapRoom));
      const tipsOverCap = round2(Math.max(0, line3CreditableTips - tipsUnderCap));

      const monthlyCredit = round2(
        tipsUnderCap * combinedRate + tipsOverCap * params.medicareRate
      );

      ytdPriorTotalFica = round2(
        ytdPriorTotalFica + cashWages + otherWages + reportedTips
      );

      const workpaperRow: EmployeeMonthWorkpaperRow = {
        employee_key: empKey,
        month: b.month,
        service_type: b.service_type,
        tipped_hours: tippedHours,
        cash_wages_excl_tips: cashWages,
        reported_fica_tips: reportedTips,
        other_ytd_wages: otherWages,
        floor_rate: floorRate,
        min_wage_required: minWageRequired,
        monthly_shortfall: monthlyShortfall,
        line2_non_creditable: line2NonCreditable,
        line3_creditable_tips: line3CreditableTips,
        ytd_fica_wages_before_creditable: ytdBeforeCreditable,
        ytd_fica_wages_after_all: ytdPriorTotalFica,
        tips_under_oasdi_cap: tipsUnderCap,
        tips_over_oasdi_cap: tipsOverCap,
        monthly_credit: monthlyCredit,
      };

      matrix.push(workpaperRow);
      empMatrixRows.push(workpaperRow);
    }

    byEmployee.set(empKey, empMatrixRows);
  }

  return { matrix, skipped, byEmployee };
}

function computeNaiveAnnualCredit(
  byEmployee: Map<string, EmployeeMonthWorkpaperRow[]>,
  params: StatutoryParams
): number {
  const combinedRate = params.ssRate + params.medicareRate;
  let totalNaiveCredit = 0;

  for (const empRows of byEmployee.values()) {
    let annualHours = 0;
    let annualCashWages = 0;
    let annualTips = 0;
    let annualOther = 0;
    const serviceType = empRows[0]?.service_type || params.defaultServiceType;
    const floorRate =
      serviceType === "beauty" ? params.beautyFloorRate : params.foodBevFloorRate;

    for (const r of empRows) {
      annualHours += r.tipped_hours;
      annualCashWages += r.cash_wages_excl_tips;
      annualTips += r.reported_fica_tips;
      annualOther += r.other_ytd_wages;
    }

    const annualMinWage = annualHours * floorRate;
    const annualShortfall = Math.max(0, annualMinWage - annualCashWages);
    const annualLine2 = Math.min(annualTips, annualShortfall);
    const annualLine3 = Math.max(0, annualTips - annualLine2);

    const ytdBeforeCreditable = annualCashWages + annualOther + annualLine2;
    const remainingCap = Math.max(0, params.oasdiCap - ytdBeforeCreditable);
    const underCap = Math.min(annualLine3, remainingCap);
    const overCap = Math.max(0, annualLine3 - underCap);

    totalNaiveCredit += round2(underCap * combinedRate + overCap * params.medicareRate);
  }

  return round2(totalNaiveCredit);
}

export function calculateForm8846(
  rows: NormalizedPayrollRow[],
  params: StatutoryParams,
  sourceColumnNames: string[] = []
): FicaCalculationResult {
  const { matrix, skipped, byEmployee } = runCoreMatrix(rows, params);

  let line1 = 0;
  let line2 = 0;
  let line3 = 0;
  let line4 = 0;
  let totalUnder = 0;
  let totalOver = 0;
  let hasOverCap = false;
  let hasBeautyRow = params.defaultServiceType === "beauty";
  const distinctMonths = new Set<string>();

  for (const r of matrix) {
    line1 += r.reported_fica_tips;
    line2 += r.line2_non_creditable;
    line3 += r.line3_creditable_tips;
    line4 += r.monthly_credit;
    totalUnder += r.tips_under_oasdi_cap;
    totalOver += r.tips_over_oasdi_cap;
    if (r.tips_over_oasdi_cap > 0) hasOverCap = true;
    if (r.service_type === "beauty") hasBeautyRow = true;
    distinctMonths.add(r.month);
  }

  line1 = round2(line1);
  line2 = round2(line2);
  line3 = round2(line3);
  line4 = round2(line4);
  totalUnder = round2(totalUnder);
  totalOver = round2(totalOver);

  // Diagnostic 1: Monthly vs Annual Aggregate Delta
  const naiveAnnualCredit = computeNaiveAnnualCredit(byEmployee, params);
  const monthlyVsAnnualDelta = round2(naiveAnnualCredit - line4);

  // Diagnostic 2: $5.15 vs $7.25 comparison
  const res515 = runCoreMatrix(rows, params, params.foodBevFloorRate);
  const res725 = runCoreMatrix(rows, params, params.beautyFloorRate);
  const creditAt515 = round2(res515.matrix.reduce((acc, r) => acc + r.monthly_credit, 0));
  const creditAt725 = round2(res725.matrix.reduce((acc, r) => acc + r.monthly_credit, 0));
  const floorMisapplicationDelta = round2(creditAt515 - creditAt725);

  // Diagnostic 3: Service Charge columns
  const serviceChargeColumnsDetected = detectServiceChargeColumns(sourceColumnNames);

  // Diagnostic 4: 2025 Beauty Salon Amended Return Banner
  const show2025BeautyAmendedBanner = params.taxYear === 2025 && hasBeautyRow;

  return {
    params,
    summary: {
      line1_total_tips: line1,
      line2_non_creditable_tips: line2,
      line3_creditable_tips: line3,
      line4_total_credit: line4,
      line4_checkbox_over_ss_cap: hasOverCap,
      sec_45bc_adjustment: line4,
      total_tips_under_cap: totalUnder,
      total_tips_over_cap: totalOver,
      employee_count: byEmployee.size,
      month_count: distinctMonths.size,
    },
    matrix,
    diagnostics: {
      naive_annual_credit: naiveAnnualCredit,
      monthly_vs_annual_delta: monthlyVsAnnualDelta,
      credit_at_515: creditAt515,
      credit_at_725: creditAt725,
      floor_misapplication_delta: floorMisapplicationDelta,
      service_charge_columns_detected: serviceChargeColumnsDetected,
      show_2025_beauty_amended_banner: show2025BeautyAmendedBanner,
      skipped_rows_count: skipped,
    },
  };
}
