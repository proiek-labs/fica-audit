"use client";

import { useState, useMemo, useCallback } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import {
  ShieldCheck,
  Upload,
  FileSpreadsheet,
  SlidersHorizontal,
  AlertTriangle,
  CheckCircle2,
  Download,
  Printer,
  Copy,
  Check,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import {
  calculateForm8846,
  getDefaultStatutoryParams,
  OFFICIAL_OASDI_CAPS,
  type ServiceType,
  type StatutoryParams,
  type TaxYear,
} from "@/lib/ficaEngine";
import {
  PAYROLL_PRESETS,
  inferColumnMapping,
  mapRowsToNormalized,
  mergeSquareTimecards,
  type ColumnMapping,
  type PayrollPresetId,
} from "@/lib/presets";
import {
  SAMPLE_BEAUTY_SALON_SQUARE,
  SAMPLE_RESTAURANT_ADP_CAP,
  type SampleDataset,
} from "@/lib/samples";
import {
  buildMaskedMatrix,
  downloadCsvMatrix,
  downloadXlsxWorkpaper,
} from "@/lib/exportWorkpaper";
import { AffiliateBanner } from "./AffiliateBanner";

interface WorkpaperEngineProps {
  initialPreset?: PayrollPresetId;
  initialServiceType?: ServiceType;
  initialTaxYear?: TaxYear;
}

function fmtUsd(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

async function parseSpreadsheetFile(file: File): Promise<{
  headers: string[];
  rows: Record<string, unknown>[];
}> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".xlsx") || lowerName.endsWith(".xls")) {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: "array" });
    const firstSheet = wb.SheetNames[0];
    if (!firstSheet) return { headers: [], rows: [] };
    const ws = wb.Sheets[firstSheet];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
      defval: "",
      raw: false,
    });
    const headers = json.length > 0 ? Object.keys(json[0]) : [];
    return { headers, rows: json };
  }

  const text = await file.text();
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  const headers = parsed.meta.fields || (parsed.data[0] ? Object.keys(parsed.data[0]) : []);
  return { headers, rows: parsed.data || [] };
}

export function WorkpaperEngine({
  initialPreset = "square",
  initialServiceType = "food_bev",
  initialTaxYear = 2026,
}: WorkpaperEngineProps) {
  const [preset, setPreset] = useState<PayrollPresetId>(initialPreset);
  const [params, setParams] = useState<StatutoryParams>(() =>
    getDefaultStatutoryParams(initialTaxYear, initialServiceType)
  );
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, unknown>[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [timecardFileName, setTimecardFileName] = useState<string>("");
  const [parseError, setParseError] = useState<string>("");

  const [mapping, setMapping] = useState<ColumnMapping>({
    employeeKey: "",
    payDate: "",
    regularHours: "",
    overtimeHours: "",
    cashWages: "",
    cashTips: "",
    creditCardTips: "",
    otherYtdWages: "",
    departmentFilterCol: "",
  });

  const [excludedDepartments, setExcludedDepartments] = useState<Set<string>>(new Set());
  const [rowServiceOverrides, setRowServiceOverrides] = useState<Record<string, ServiceType>>({});
  const [maskEmployeeIds, setMaskEmployeeIds] = useState(false);
  const [jeCopied, setJeCopied] = useState(false);
  const [mapperOpen, setMapperOpen] = useState(false);

  const handleTaxYearChange = (year: TaxYear) => {
    setParams((prev) => ({
      ...prev,
      taxYear: year,
      oasdiCap: OFFICIAL_OASDI_CAPS[year],
    }));
  };

  const handlePresetChange = (newPreset: PayrollPresetId) => {
    setPreset(newPreset);
    if (rawHeaders.length > 0) {
      setMapping(inferColumnMapping(rawHeaders, newPreset));
    }
  };

  const loadParsedData = useCallback(
    (
      headers: string[],
      rows: Record<string, unknown>[],
      name: string,
      activePreset: PayrollPresetId
    ) => {
      setRawHeaders(headers);
      setRawRows(rows);
      setFileName(name);
      setTimecardFileName("");
      setExcludedDepartments(new Set());
      setRowServiceOverrides({});
      setParseError("");
      setMapping(inferColumnMapping(headers, activePreset));
    },
    []
  );

  const handlePrimaryFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { headers, rows } = await parseSpreadsheetFile(file);
      if (rows.length === 0) {
        setParseError("No data rows found in the uploaded file.");
        return;
      }
      loadParsedData(headers, rows, file.name, preset);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to parse file.");
    }
  };

  const handleTimecardFile = async (file: File | undefined) => {
    if (!file || rawRows.length === 0) return;
    try {
      const { rows: tcRows } = await parseSpreadsheetFile(file);
      const merged = mergeSquareTimecards(
        rawRows,
        tcRows,
        mapping.employeeKey || "Team Member",
        mapping.payDate || "Pay Date"
      );
      setRawRows(merged);
      setTimecardFileName(file.name);
      if (!rawHeaders.includes("Regular Hours")) {
        const nextHeaders = [...rawHeaders, "Regular Hours"];
        setRawHeaders(nextHeaders);
        setMapping((prev) => ({ ...prev, regularHours: "Regular Hours" }));
      }
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to merge timecards.");
    }
  };

  const handleLoadSample = (sample: SampleDataset) => {
    const parsed = Papa.parse<Record<string, unknown>>(sample.csv, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
    });
    const headers = parsed.meta.fields || [];
    setPreset(sample.preset);
    setParams(getDefaultStatutoryParams(sample.taxYear, sample.serviceType));
    loadParsedData(headers, parsed.data, sample.label, sample.preset);
  };

  const availableDepartments = useMemo(() => {
    if (!mapping.departmentFilterCol) return [];
    const set = new Set<string>();
    for (const r of rawRows) {
      const v = String(r[mapping.departmentFilterCol] ?? "").trim();
      if (v) set.add(v);
    }
    return Array.from(set).sort();
  }, [rawRows, mapping.departmentFilterCol]);

  const normalizedRows = useMemo(() => {
    if (rawRows.length === 0) return [];
    return mapRowsToNormalized(
      rawRows,
      mapping,
      params.defaultServiceType,
      excludedDepartments,
      rowServiceOverrides
    );
  }, [rawRows, mapping, params.defaultServiceType, excludedDepartments, rowServiceOverrides]);

  const result = useMemo(() => {
    if (normalizedRows.length === 0) return null;
    return calculateForm8846(normalizedRows, params, rawHeaders);
  }, [normalizedRows, params, rawHeaders]);

  const toggleDepartment = (dept: string) => {
    setExcludedDepartments((prev) => {
      const next = new Set(prev);
      if (next.has(dept)) next.delete(dept);
      else next.add(dept);
      return next;
    });
  };

  const toggleEmployeeServiceOverride = (empKey: string, current: ServiceType) => {
    const nextVal: ServiceType = current === "beauty" ? "food_bev" : "beauty";
    setRowServiceOverrides((prev) => ({ ...prev, [empKey]: nextVal }));
  };

  const handleExportXlsx = async () => {
    if (!result) return;
    const finalRes = await buildMaskedMatrix(result, maskEmployeeIds);
    downloadXlsxWorkpaper(finalRes);
  };

  const handleExportCsv = async () => {
    if (!result) return;
    const finalRes = await buildMaskedMatrix(result, maskEmployeeIds);
    downloadCsvMatrix(finalRes);
  };

  const sec45BcMemoText = result
    ? `IRC § 45B(c) Deduction Adjustment Memo (Tax Year ${params.taxYear})
Form 8846 Line 4 Credit: ${fmtUsd(result.summary.line4_total_credit)}
Mandatory Income Tax Deduction Reduction (§ 45B(c)): ${fmtUsd(result.summary.sec_45bc_adjustment)}
Journal Entry:
  DR Form 3800 / Form 8846 Credit Asset   ${fmtUsd(result.summary.sec_45bc_adjustment)}
  CR Payroll Tax / FICA Expense          ${fmtUsd(result.summary.sec_45bc_adjustment)}
Software Notes:
- UltraTax CS: Screen 8846 / M-1 — Confirm FICA deduction reduction of ${fmtUsd(result.summary.sec_45bc_adjustment)}.
- Drake Tax: Form 8846 Screen — Verify 'Reduce payroll tax deduction by credit' = ${fmtUsd(result.summary.sec_45bc_adjustment)}.
- Lacerte / ProConnect: Screen 34 (General Business Credits) — Confirm Schedule M-1 / Taxes & Licenses reduction of ${fmtUsd(result.summary.sec_45bc_adjustment)}.`
    : "";

  const handleCopyMemo = async () => {
    if (!sec45BcMemoText) return;
    try {
      await navigator.clipboard.writeText(sec45BcMemoText);
      setJeCopied(true);
      setTimeout(() => setJeCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs no-print">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Tax Year */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              1. Tax Year &amp; OASDI Cap
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([2025, 2026, 2027] as TaxYear[]).map((yr) => {
                const active = params.taxYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleTaxYearChange(yr)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-bold">{yr}</div>
                    <div
                      className={`text-[11px] tabular-nums ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      ${OFFICIAL_OASDI_CAPS[yr].toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Service Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              2. Industry Statutory Floor
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setParams((p) => ({ ...p, defaultServiceType: "food_bev" }))
                }
                className={`rounded-lg border px-3 py-2 text-left transition ${
                  params.defaultServiceType === "food_bev"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold">Food &amp; Beverage</div>
                <div
                  className={`text-[11px] tabular-nums ${
                    params.defaultServiceType === "food_bev"
                      ? "text-slate-300"
                      : "text-slate-500"
                  }`}
                >
                  ${params.foodBevFloorRate.toFixed(2)}/hr (§ 45B(b))
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  setParams((p) => ({ ...p, defaultServiceType: "beauty" }))
                }
                className={`rounded-lg border px-3 py-2 text-left transition ${
                  params.defaultServiceType === "beauty"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <div className="text-xs font-bold">Beauty Services</div>
                <div
                  className={`text-[11px] tabular-nums ${
                    params.defaultServiceType === "beauty"
                      ? "text-slate-300"
                      : "text-slate-500"
                  }`}
                >
                  ${params.beautyFloorRate.toFixed(2)}/hr (OBBBA)
                </div>
              </button>
            </div>
          </div>

          {/* Payroll Preset */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              3. Payroll Export Preset
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(["square", "gusto", "adp", "toast", "custom"] as PayrollPresetId[]).map(
                (pid) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => handlePresetChange(pid)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                      preset === pid
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {PAYROLL_PRESETS[pid].shortName}
                  </button>
                )
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {PAYROLL_PRESETS[preset].exportGuide}
            </p>
          </div>
        </div>

        {/* Expandable Anti-PTIN Statutory Assumptions & Parameters */}
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-2 text-[11px] text-slate-600">
            Default statutory inputs (including projected 2027 OASDI cap) are illustrative reference values only. Expand &lsquo;Editable CPA Overrides&rsquo; below to verify or override every rate against official IRS/SSA publications before exporting.
          </p>
          <button
            type="button"
            onClick={() => setAssumptionsOpen(!assumptionsOpen)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Statutory Assumptions &amp; Parameters (Editable CPA Overrides)
            {assumptionsOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {assumptionsOpen && (
            <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Food &amp; Bev Floor ($/hr)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={params.foodBevFloorRate}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      foodBevFloorRate: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Beauty Floor ($/hr)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={params.beautyFloorRate}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      beautyFloorRate: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  OASDI Wage Cap ($)
                </label>
                <input
                  type="number"
                  step="100"
                  value={params.oasdiCap}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      oasdiCap: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Employer SS Rate (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={(params.ssRate * 100).toFixed(2)}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      ssRate: (parseFloat(e.target.value) || 0) / 100,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  Employer Medicare (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={(params.medicareRate * 100).toFixed(2)}
                  onChange={(e) =>
                    setParams((p) => ({
                      ...p,
                      medicareRate: (parseFloat(e.target.value) || 0) / 100,
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Dropzone & Sample Datasets */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs no-print">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Upload Payroll CSV or XLSX ({PAYROLL_PRESETS[preset].name})
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              100% Client-Side Processing — Your payroll CSV never leaves your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleLoadSample(SAMPLE_BEAUTY_SALON_SQUARE)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-slate-600" />
              {SAMPLE_BEAUTY_SALON_SQUARE.label}
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample(SAMPLE_RESTAURANT_ADP_CAP)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-slate-600" />
              {SAMPLE_RESTAURANT_ADP_CAP.label}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center transition hover:border-slate-400 hover:bg-slate-100/70">
            <Upload className="h-7 w-7 text-slate-500" />
            <span className="mt-2 text-xs font-semibold text-slate-800">
              {fileName ? `Loaded: ${fileName}` : "Drop Payroll CSV / XLSX here or click to browse"}
            </span>
            <span className="mt-1 text-[11px] text-slate-500">
              Supports .csv, .xlsx, .xls • Processed strictly in-browser
            </span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => handlePrimaryFile(e.target.files?.[0])}
            />
          </label>

          {preset === "square" ? (
            <label
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition ${
                rawRows.length > 0
                  ? "border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-100/70"
                  : "border-slate-200 bg-slate-50/40 opacity-60"
              }`}
            >
              <FileSpreadsheet className="h-7 w-7 text-slate-500" />
              <span className="mt-2 text-xs font-semibold text-slate-800">
                {timecardFileName
                  ? `Merged Timecards: ${timecardFileName}`
                  : "Optional: Square Shifts Timecards CSV (Merge Hours)"}
              </span>
              <span className="mt-1 text-[11px] text-slate-500">
                Merges Paid Hours by Team Member + Date if Payroll Details lacks hours
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                disabled={rawRows.length === 0}
                className="hidden"
                onChange={(e) => handleTimecardFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div className="flex flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              <div className="font-semibold text-slate-800">
                Normalized 7-Column Schema
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px]">
                <li>employee_key, pay_date (grouped by YYYY-MM)</li>
                <li>service_type (food_bev $5.15 vs beauty $7.25)</li>
                <li>tipped_hours, cash_wages_excl_tips, reported_fica_tips</li>
                <li>other_ytd_wages (optional, for OASDI cap accuracy)</li>
              </ul>
            </div>
          )}
        </div>

        {parseError && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {parseError}
          </div>
        )}

        {/* Interactive Column Mapper & Department Filter */}
        {rawHeaders.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setMapperOpen(!mapperOpen)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              {mapperOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              Interactive Column Mapper ({rawRows.length} rows loaded)
            </button>

            {mapperOpen && (
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
                {(
                  [
                    ["employeeKey", "Employee Key *"],
                    ["payDate", "Pay / Check Date *"],
                    ["regularHours", "Regular / Tipped Hours *"],
                    ["overtimeHours", "Overtime Hours (optional)"],
                    ["cashWages", "Cash Wages Excl. Tips *"],
                    ["cashTips", "Cash / Declared Tips *"],
                    ["creditCardTips", "Credit Card Tips (optional)"],
                    ["otherYtdWages", "Other YTD Wages (optional)"],
                  ] as [keyof ColumnMapping, string][]
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-1 block text-[11px] font-medium text-slate-600">
                      {label}
                    </label>
                    <select
                      value={mapping[field] || ""}
                      onChange={(e) =>
                        setMapping((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900"
                    >
                      <option value="">— Not Mapped —</option>
                      {rawHeaders.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {availableDepartments.length > 0 && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] font-semibold text-slate-700">
                  Exclude Non-Tipped Job/Department Roles (e.g., BOH Kitchen):
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableDepartments.map((dept) => {
                    const excluded = excludedDepartments.has(dept);
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => toggleDepartment(dept)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                          excluded
                            ? "border-red-300 bg-red-50 text-red-700 line-through"
                            : "border-slate-300 bg-white text-slate-700"
                        }`}
                      >
                        {dept}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Results & Diagnostics */}
      {result && (
        <>
          {/* 2025 Beauty Amended Return & IRC § 224 Banner */}
          {result.diagnostics.show_2025_beauty_amended_banner && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-900 print-break-inside-avoid">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
                <div>
                  <div className="font-semibold">
                    2025 Beauty Salon Amended Return Opportunity (Form 1120-X / 1065-X / 1040-X)
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Under OBBBA P.L. 119-21 § 70201(e), beauty service establishments became
                    eligible for tax years beginning after Dec 31, 2024, with a 3-year amended
                    return window for 2025 filings. Note that the employee &ldquo;No Tax on
                    Tips&rdquo; deduction (IRC § 224) only affects employee income tax and does{" "}
                    <strong>not</strong> reduce the employer&rsquo;s § 45B FICA tip credit.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Rev. Rul. 2012-18 Service Charge Warning */}
          {result.diagnostics.service_charge_columns_detected.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 print-break-inside-avoid">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <div className="font-semibold">
                    Rev. Rul. 2012-18 Service Charge Warning
                  </div>
                  <p className="mt-1">
                    Detected column(s):{" "}
                    <span className="font-mono font-semibold">
                      {result.diagnostics.service_charge_columns_detected.join(", ")}
                    </span>
                    . Mandatory service charges and automatic gratuities are{" "}
                    <strong>wages, not tips</strong>, and cannot be included in Form 8846 Line 1.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form 8846 Summary Mirror */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-full-width print-break-inside-avoid">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  IRS Form 8846 (Rev. 12-2026) Summary — Tax Year {params.taxYear}
                </h2>
                <p className="text-xs text-slate-500">
                  {result.summary.employee_count} employees • {result.summary.month_count} active
                  months • OASDI Cap: {fmtUsd(params.oasdiCap)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => setMaskEmployeeIds(!maskEmployeeIds)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    maskEmployeeIds
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  {maskEmployeeIds ? "SHA-256 PII Masking ON" : "Mask Employee Names (SHA-256)"}
                </button>
                <button
                  type="button"
                  onClick={handleExportXlsx}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Structured 4-Tab .xlsx Workbook for CPA Review
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .csv Matrix
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Form 8846 Line 1
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {fmtUsd(result.summary.line1_total_tips)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">Total FICA Tips Received</div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Form 8846 Line 2
                </div>
                <div className="mt-1 text-xl font-bold text-amber-700 tabular-nums">
                  {fmtUsd(result.summary.line2_non_creditable_tips)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Non-Creditable (Min. Wage Shortfall)
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Form 8846 Line 3
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {fmtUsd(result.summary.line3_creditable_tips)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Creditable Tips (Line 1 − Line 2)
                </div>
              </div>

              <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                  Form 8846 Line 4 (Total Credit)
                </div>
                <div className="mt-1 text-xl font-bold text-emerald-900 tabular-nums">
                  {fmtUsd(result.summary.line4_total_credit)}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-800">
                  § 45B(c) Add-Back: {fmtUsd(result.summary.sec_45bc_adjustment)}
                </div>
              </div>
            </div>

            {/* Line 4 OASDI Cap Indicator & Diagnostic Checks */}
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
              <div
                className={`rounded-lg border p-3 text-xs ${
                  result.summary.line4_checkbox_over_ss_cap
                    ? "border-amber-300 bg-amber-50 text-amber-950"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {result.summary.line4_checkbox_over_ss_cap ? (
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  )}
                  Form 8846 Line 4 OASDI Cap Checkbox:{" "}
                  {result.summary.line4_checkbox_over_ss_cap ? "CHECKED (YES)" : "NO"}
                </div>
                <p className="mt-1 text-[11px] tabular-nums">
                  Under Cap @ 7.65%: {fmtUsd(result.summary.total_tips_under_cap)} | Over Cap @
                  1.45%: {fmtUsd(result.summary.total_tips_over_cap)}
                </p>
              </div>

              <div
                className={`rounded-lg border p-3 text-xs ${
                  Math.abs(result.diagnostics.monthly_vs_annual_delta) > 0.01
                    ? "border-rose-200 bg-rose-50 text-rose-950"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <div className="font-semibold">
                  Monthly vs. Annual Aggregate Delta:{" "}
                  <span className="tabular-nums">
                    {fmtUsd(result.diagnostics.monthly_vs_annual_delta)}
                  </span>
                </div>
                <p className="mt-1 text-[11px]">
                  Naive annual grouping would yield{" "}
                  <span className="tabular-nums font-medium">
                    {fmtUsd(result.diagnostics.naive_annual_credit)}
                  </span>
                  . Monthly per-employee grouping prevents IRS audit disallowance.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <div className="font-semibold">
                  $5.15 vs. $7.25 Floor Impact:{" "}
                  <span className="tabular-nums">
                    {fmtUsd(result.diagnostics.floor_misapplication_delta)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] tabular-nums">
                  At $5.15/hr (Food): {fmtUsd(result.diagnostics.credit_at_515)} vs. At $7.25/hr
                  (Beauty): {fmtUsd(result.diagnostics.credit_at_725)}.
                </p>
              </div>
            </div>

            {/* IRC § 45B(c) Journal Entry Memo */}
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="mb-2 text-[11px] font-medium text-amber-800">
                Illustrative Workpaper Mapping Only: Mechanical formatting aids for licensed tax professionals — not tax return preparation or a substantive tax determination. Your CPA must independently verify all entries.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-900">
                  IRC § 45B(c) Wage / FICA Deduction Adjustment Memo (UltraTax, Drake, Lacerte, ProConnect)
                </div>
                <button
                  type="button"
                  onClick={handleCopyMemo}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 no-print"
                >
                  {jeCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {jeCopied ? "Copied Memo" : "Copy Journal Entry"}
                </button>
              </div>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-700">
                {sec45BcMemoText}
              </pre>
            </div>
          </section>

          {/* Employee × Month Workpaper Matrix */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-full-width">
            <h3 className="text-sm font-bold text-slate-900">
              Employee × Month Audit Trail Matrix ({result.matrix.length} rows)
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-2.5 py-2 text-left">Employee</th>
                    <th className="px-2.5 py-2 text-left">Month</th>
                    <th className="px-2.5 py-2 text-left">Floor</th>
                    <th className="px-2.5 py-2 text-right">Hours</th>
                    <th className="px-2.5 py-2 text-right">Base Wages</th>
                    <th className="px-2.5 py-2 text-right">FICA Tips</th>
                    <th className="px-2.5 py-2 text-right">Line 2</th>
                    <th className="px-2.5 py-2 text-right">Line 3</th>
                    <th className="px-2.5 py-2 text-right">7.65% Tips</th>
                    <th className="px-2.5 py-2 text-right">1.45% Tips</th>
                    <th className="px-2.5 py-2 text-right">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {result.matrix.map((r) => (
                    <tr key={`${r.employee_key}-${r.month}`} className="hover:bg-slate-50">
                      <td className="px-2.5 py-2 font-medium text-slate-900">
                        {r.employee_key}
                      </td>
                      <td className="px-2.5 py-2 text-slate-600">{r.month}</td>
                      <td className="px-2.5 py-2">
                        <button
                          type="button"
                          onClick={() =>
                            toggleEmployeeServiceOverride(r.employee_key, r.service_type)
                          }
                          title="Click to toggle $5.15 vs $7.25 for this employee"
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          ${r.floor_rate.toFixed(2)}
                        </button>
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-700">
                        {r.tipped_hours.toFixed(2)}
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-700">
                        {fmtUsd(r.cash_wages_excl_tips)}
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-700">
                        {fmtUsd(r.reported_fica_tips)}
                      </td>
                      <td className="px-2.5 py-2 text-right text-amber-700">
                        {fmtUsd(r.line2_non_creditable)}
                      </td>
                      <td className="px-2.5 py-2 text-right font-medium text-slate-900">
                        {fmtUsd(r.line3_creditable_tips)}
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-700">
                        {fmtUsd(r.tips_under_oasdi_cap)}
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-700">
                        {fmtUsd(r.tips_over_oasdi_cap)}
                      </td>
                      <td className="px-2.5 py-2 text-right font-bold text-emerald-800">
                        {fmtUsd(r.monthly_credit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <AffiliateBanner preset={preset} serviceType={params.defaultServiceType} />
    </div>
  );
}
