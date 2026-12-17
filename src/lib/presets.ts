import type { NormalizedPayrollRow, ServiceType } from "./ficaEngine";

export type PayrollPresetId = "square" | "gusto" | "adp" | "toast" | "custom";

export interface ColumnMapping {
  employeeKey: string;
  payDate: string;
  regularHours: string;
  overtimeHours?: string;
  cashWages: string;
  cashTips: string;
  creditCardTips?: string;
  otherYtdWages?: string;
  departmentFilterCol?: string;
}

export interface PresetConfig {
  id: PayrollPresetId;
  name: string;
  shortName: string;
  exportGuide: string;
  candidates: {
    employeeKey: string[];
    payDate: string[];
    regularHours: string[];
    overtimeHours: string[];
    cashWages: string[];
    cashTips: string[];
    creditCardTips: string[];
    otherYtdWages: string[];
    departmentFilterCol: string[];
  };
}

export const PAYROLL_PRESETS: Record<PayrollPresetId, PresetConfig> = {
  square: {
    id: "square",
    name: "Square Payroll",
    shortName: "Square",
    exportGuide:
      "Export Payroll Details CSV/XLSX from Square Dashboard -> Reports -> Payroll Details. If hours are missing, optionally upload Square Shifts Timecards CSV to merge hours by Team Member + Date.",
    candidates: {
      employeeKey: ["Team Member", "Employee Name", "Employee", "Name"],
      payDate: ["Pay Date", "Check Date", "Date", "Pay Period End"],
      regularHours: ["Regular Hours", "Hours", "Total Hours", "Tipped Hours"],
      overtimeHours: ["Overtime Hours", "OT Hours", "Doubletime Hours"],
      cashWages: ["Regular Pay", "Base Pay", "Total Pay", "Gross Pay", "Base Wages"],
      cashTips: ["Cash Tips", "Declared Cash Tips"],
      creditCardTips: ["Credit Card Tips", "CC Tips", "Card Tips", "Tips"],
      otherYtdWages: ["Other YTD Wages", "Bonus", "Commission"],
      departmentFilterCol: ["Job Title", "Job", "Role", "Department"],
    },
  },
  gusto: {
    id: "gusto",
    name: "Gusto Payroll",
    shortName: "Gusto",
    exportGuide:
      "Export Payroll Journal CSV from Gusto -> Reports -> Payroll Journal (select Check Date, Regular/OT Hours, Regular Earnings, Cash Tips, and Paycheck Tips).",
    candidates: {
      employeeKey: ["Employee Name", "Employee", "Team Member", "Name"],
      payDate: ["Check Date", "Pay Date", "Payday", "Date"],
      regularHours: ["Regular Hours", "Hours", "Tipped Hours"],
      overtimeHours: ["Overtime Hours", "OT Hours"],
      cashWages: ["Regular Earnings", "Base Wages", "Regular Pay", "Wages"],
      cashTips: ["Cash Tips", "Declared Cash Tips"],
      creditCardTips: ["Paycheck Tips", "Credit Card Tips", "CC Tips", "Tips"],
      otherYtdWages: ["Other YTD Wages", "Bonus", "Other Earnings"],
      departmentFilterCol: ["Department", "Job", "Title"],
    },
  },
  adp: {
    id: "adp",
    name: "ADP RUN / Workforce Now",
    shortName: "ADP RUN",
    exportGuide:
      "Export Payroll Summary CSV/XLSX from ADP RUN -> Reports -> Payroll Summary or Wage & Hour Report.",
    candidates: {
      employeeKey: ["Employee Name", "File #", "Employee", "Name"],
      payDate: ["Payroll Check Date", "Check Date", "Pay Date", "Date"],
      regularHours: ["Reg Hours", "Regular Hours", "Hours"],
      overtimeHours: ["O/T Hours", "Overtime Hours", "OT Hours"],
      cashWages: ["Reg Earnings", "Regular Earnings", "Base Wages", "Gross Earnings"],
      cashTips: ["Cash Tips", "Reported Cash Tips"],
      creditCardTips: ["CC Tips", "Credit Card Tips", "Charged Tips", "Tips"],
      otherYtdWages: ["Other YTD Wages", "Other Earnings", "Bonus"],
      departmentFilterCol: ["Department", "Dept", "Job Code"],
    },
  },
  toast: {
    id: "toast",
    name: "Toast Payroll",
    shortName: "Toast",
    exportGuide:
      "Export Payroll Register or FICA Tip Credit Report CSV from Toast Payroll. Use the Job/Department filter below to exclude non-tipped Back-of-House (BOH) staff.",
    candidates: {
      employeeKey: ["Employee", "Employee Name", "Name"],
      payDate: ["Check Date", "Pay Date", "Date"],
      regularHours: ["Hours", "Regular Hours", "Tipped Hours"],
      overtimeHours: ["Overtime Hours", "OT Hours"],
      cashWages: ["Base Wages", "Regular Wages", "Regular Pay", "Cash Wages"],
      cashTips: ["Declared Cash Tips", "Cash Tips"],
      creditCardTips: ["Credit Card Tips", "CC Tips", "Non-Cash Tips", "Tips"],
      otherYtdWages: ["Other YTD Wages", "Other Pay", "Bonus"],
      departmentFilterCol: ["Job/Department", "Department", "Job", "Job Title"],
    },
  },
  custom: {
    id: "custom",
    name: "Custom CSV / XLSX",
    shortName: "Custom",
    exportGuide:
      "Map any payroll CSV or XLSX columns to the 7-column IRS Form 8846 normalized schema.",
    candidates: {
      employeeKey: ["employee_key", "Employee Name", "Employee", "Team Member", "Name", "File #"],
      payDate: ["pay_date", "Pay Date", "Check Date", "Payroll Check Date", "Date"],
      regularHours: ["tipped_hours", "Regular Hours", "Reg Hours", "Hours"],
      overtimeHours: ["Overtime Hours", "O/T Hours", "OT Hours"],
      cashWages: ["cash_wages_excl_tips", "Base Wages", "Regular Pay", "Regular Earnings", "Reg Earnings"],
      cashTips: ["reported_fica_tips", "Cash Tips", "Declared Cash Tips"],
      creditCardTips: ["Credit Card Tips", "CC Tips", "Paycheck Tips", "Tips"],
      otherYtdWages: ["other_ytd_wages", "Other YTD Wages", "Bonus"],
      departmentFilterCol: ["Job/Department", "Department", "Job", "Job Title"],
    },
  },
};

function findMatchingHeader(headers: string[], candidates: string[]): string {
  const lowerMap = new Map<string, string>();
  for (const h of headers) {
    lowerMap.set(h.trim().toLowerCase(), h);
  }
  for (const c of candidates) {
    const exact = lowerMap.get(c.toLowerCase());
    if (exact) return exact;
  }
  for (const c of candidates) {
    const cl = c.toLowerCase();
    for (const h of headers) {
      if (h.toLowerCase().includes(cl)) return h;
    }
  }
  return "";
}

export function inferColumnMapping(
  headers: string[],
  presetId: PayrollPresetId
): ColumnMapping {
  const preset = PAYROLL_PRESETS[presetId] || PAYROLL_PRESETS.custom;
  return {
    employeeKey: findMatchingHeader(headers, preset.candidates.employeeKey),
    payDate: findMatchingHeader(headers, preset.candidates.payDate),
    regularHours: findMatchingHeader(headers, preset.candidates.regularHours),
    overtimeHours: findMatchingHeader(headers, preset.candidates.overtimeHours),
    cashWages: findMatchingHeader(headers, preset.candidates.cashWages),
    cashTips: findMatchingHeader(headers, preset.candidates.cashTips),
    creditCardTips: findMatchingHeader(headers, preset.candidates.creditCardTips),
    otherYtdWages: findMatchingHeader(headers, preset.candidates.otherYtdWages),
    departmentFilterCol: findMatchingHeader(headers, preset.candidates.departmentFilterCol),
  };
}

export function parseCurrencyOrNumber(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (val === undefined || val === null) return 0;
  const cleaned = String(val).replace(/[$,\s]/g, "").trim();
  if (!cleaned) return 0;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function mapRowsToNormalized(
  rawRows: Record<string, unknown>[],
  mapping: ColumnMapping,
  defaultServiceType: ServiceType,
  excludedDepartments: Set<string> = new Set(),
  rowServiceOverrides: Record<string, ServiceType> = {}
): NormalizedPayrollRow[] {
  const normalized: NormalizedPayrollRow[] = [];

  for (const raw of rawRows) {
    if (mapping.departmentFilterCol && excludedDepartments.size > 0) {
      const dept = String(raw[mapping.departmentFilterCol] ?? "").trim();
      if (dept && excludedDepartments.has(dept)) {
        continue;
      }
    }

    const empKey = mapping.employeeKey ? String(raw[mapping.employeeKey] ?? "").trim() : "";
    const payDate = mapping.payDate ? String(raw[mapping.payDate] ?? "").trim() : "";
    if (!empKey || !payDate) continue;

    const regHours = mapping.regularHours ? parseCurrencyOrNumber(raw[mapping.regularHours]) : 0;
    const otHours = mapping.overtimeHours ? parseCurrencyOrNumber(raw[mapping.overtimeHours]) : 0;
    const cashWages = mapping.cashWages ? parseCurrencyOrNumber(raw[mapping.cashWages]) : 0;
    const cashTips = mapping.cashTips ? parseCurrencyOrNumber(raw[mapping.cashTips]) : 0;
    const ccTips =
      mapping.creditCardTips && mapping.creditCardTips !== mapping.cashTips
        ? parseCurrencyOrNumber(raw[mapping.creditCardTips])
        : 0;
    const otherWages = mapping.otherYtdWages ? parseCurrencyOrNumber(raw[mapping.otherYtdWages]) : 0;

    normalized.push({
      employee_key: empKey,
      pay_date: payDate,
      service_type: rowServiceOverrides[empKey] || defaultServiceType,
      tipped_hours: regHours + otHours,
      cash_wages_excl_tips: cashWages,
      reported_fica_tips: cashTips + ccTips,
      other_ytd_wages: otherWages,
    });
  }

  return normalized;
}

/**
 * Merges Square Shifts Timecards hours into Square Payroll Details rows by (employee, date).
 */
export function mergeSquareTimecards(
  payrollRows: Record<string, unknown>[],
  timecardRows: Record<string, unknown>[],
  employeeColPayroll: string,
  dateColPayroll: string
): Record<string, unknown>[] {
  if (!timecardRows.length) return payrollRows;

  const tcHeaders = Object.keys(timecardRows[0] || {});
  const tcEmpCol = findMatchingHeader(tcHeaders, ["Team Member", "Employee Name", "Employee", "Name"]);
  const tcDateCol = findMatchingHeader(tcHeaders, ["Date", "Shift Date", "Pay Date", "Clockin Date"]);
  const tcHoursCol = findMatchingHeader(tcHeaders, ["Paid Hours", "Total Hours", "Regular Hours", "Hours"]);

  if (!tcEmpCol || !tcDateCol || !tcHoursCol) return payrollRows;

  const hoursMap = new Map<string, number>();
  for (const tc of timecardRows) {
    const emp = String(tc[tcEmpCol] ?? "").trim().toLowerCase();
    const dt = String(tc[tcDateCol] ?? "").trim().slice(0, 10);
    const hrs = parseCurrencyOrNumber(tc[tcHoursCol]);
    if (emp && dt) {
      const k = `${emp}|||${dt}`;
      hoursMap.set(k, (hoursMap.get(k) || 0) + hrs);
    }
  }

  return payrollRows.map((row) => {
    const emp = String(row[employeeColPayroll] ?? "").trim().toLowerCase();
    const dt = String(row[dateColPayroll] ?? "").trim().slice(0, 10);
    const mergedHrs = hoursMap.get(`${emp}|||${dt}`);
    if (mergedHrs !== undefined && parseCurrencyOrNumber(row["Regular Hours"]) === 0) {
      return { ...row, "Regular Hours": mergedHrs };
    }
    return row;
  });
}
