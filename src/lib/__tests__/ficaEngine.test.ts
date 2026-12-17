import { describe, it, expect } from "vitest";
import {
  calculateForm8846,
  getDefaultStatutoryParams,
  parsePayDateToMonth,
  type NormalizedPayrollRow,
} from "../ficaEngine";
import {
  inferColumnMapping,
  mapRowsToNormalized,
  mergeSquareTimecards,
} from "../presets";

describe("IRS Form 8846 Calculation Engine", () => {
  it("computes food & beverage ($5.15/hr) vs beauty ($7.25/hr) monthly shortfall accurately", () => {
    const baseRow: NormalizedPayrollRow = {
      employee_key: "Emp A",
      pay_date: "2026-03-15",
      tipped_hours: 100,
      cash_wages_excl_tips: 400, // $4.00/hr -> shortfall is $115 at $5.15/hr, $325 at $7.25/hr
      reported_fica_tips: 1000,
    };

    const foodParams = getDefaultStatutoryParams(2026, "food_bev");
    const foodResult = calculateForm8846([baseRow], foodParams);
    expect(foodResult.summary.line1_total_tips).toBe(1000);
    expect(foodResult.summary.line2_non_creditable_tips).toBe(115); // 515 - 400
    expect(foodResult.summary.line3_creditable_tips).toBe(885);
    expect(foodResult.summary.line4_total_credit).toBe(67.7); // 885 * 0.0765 = 67.7025 -> 67.70
    expect(foodResult.summary.sec_45bc_adjustment).toBe(foodResult.summary.line4_total_credit);

    const beautyParams = getDefaultStatutoryParams(2026, "beauty");
    const beautyResult = calculateForm8846([baseRow], beautyParams);
    expect(beautyResult.summary.line2_non_creditable_tips).toBe(325); // 725 - 400
    expect(beautyResult.summary.line3_creditable_tips).toBe(675);
    expect(beautyResult.summary.line4_total_credit).toBe(51.64); // 675 * 0.0765 = 51.6375 -> 51.64
    expect(beautyResult.diagnostics.floor_misapplication_delta).toBe(16.06); // 67.70 - 51.64
  });

  it("detects monthly vs annual aggregate discrepancy", () => {
    // Month 1: 100 hrs, $300 base (shortfall $215 at $5.15/hr), $1000 tips -> Line 2 = $215, Line 3 = $785
    // Month 2: 100 hrs, $900 base (excess $385 above $515), $1000 tips -> Line 2 = $0, Line 3 = $1000
    // Monthly total Line 3 = $1,785.
    // Naive annual aggregate: 200 hrs * $5.15 = $1,030 vs $1,200 base -> $0 shortfall -> Line 3 = $2,000!
    const rows: NormalizedPayrollRow[] = [
      {
        employee_key: "Server 1",
        pay_date: "2026-01-15",
        tipped_hours: 100,
        cash_wages_excl_tips: 300,
        reported_fica_tips: 1000,
      },
      {
        employee_key: "Server 1",
        pay_date: "2026-02-15",
        tipped_hours: 100,
        cash_wages_excl_tips: 900,
        reported_fica_tips: 1000,
      },
    ];

    const params = getDefaultStatutoryParams(2026, "food_bev");
    const result = calculateForm8846(rows, params);

    expect(result.summary.line2_non_creditable_tips).toBe(215);
    expect(result.summary.line3_creditable_tips).toBe(1785);
    expect(result.summary.line4_total_credit).toBe(136.55); // 785*0.0765 (60.05) + 1000*0.0765 (76.50)
    expect(result.diagnostics.naive_annual_credit).toBe(153); // 2000 * 0.0765
    expect(result.diagnostics.monthly_vs_annual_delta).toBe(16.45);
  });

  it("splits OASDI cap at $184,500 (2026): 7.65% under cap, 1.45% over cap, and sets Line 4 checkbox", () => {
    const rows: NormalizedPayrollRow[] = [
      {
        employee_key: "High Earner",
        pay_date: "2026-01-31",
        tipped_hours: 160,
        cash_wages_excl_tips: 180000, // Leaves $4,500 OASDI room
        reported_fica_tips: 10000,   // $4,500 @ 7.65% + $5,500 @ 1.45%
      },
    ];

    const params = getDefaultStatutoryParams(2026, "food_bev");
    const result = calculateForm8846(rows, params);

    expect(result.summary.line4_checkbox_over_ss_cap).toBe(true);
    expect(result.summary.total_tips_under_cap).toBe(4500);
    expect(result.summary.total_tips_over_cap).toBe(5500);
    // 4500 * 0.0765 = 344.25; 5500 * 0.0145 = 79.75 -> total = 424.00
    expect(result.summary.line4_total_credit).toBe(424);
    expect(result.summary.sec_45bc_adjustment).toBe(424);
  });

  it("enforces IRC § 45B(c) adjustment strictly equals Line 4 credit across multiple employees", () => {
    const rows: NormalizedPayrollRow[] = [
      {
        employee_key: "Emp 1",
        pay_date: "2026-05-01",
        tipped_hours: 120,
        cash_wages_excl_tips: 1200,
        reported_fica_tips: 3400,
      },
      {
        employee_key: "Emp 2",
        pay_date: "2026-05-01",
        tipped_hours: 80,
        cash_wages_excl_tips: 300,
        reported_fica_tips: 950,
      },
    ];

    const result = calculateForm8846(rows, getDefaultStatutoryParams(2026, "food_bev"));
    expect(result.summary.sec_45bc_adjustment).toBe(result.summary.line4_total_credit);
    expect(result.summary.line4_total_credit).toBeGreaterThan(0);
  });

  it("maps Square, Gusto, ADP, and Toast presets accurately", () => {
    // 1. Square + Shifts Timecards merge
    const squareHeaders = ["Team Member", "Pay Date", "Regular Hours", "Overtime Hours", "Regular Pay", "Cash Tips", "Credit Card Tips"];
    const sqMap = inferColumnMapping(squareHeaders, "square");
    expect(sqMap.employeeKey).toBe("Team Member");
    expect(sqMap.payDate).toBe("Pay Date");
    const sqRaw = [
      { "Team Member": "Jane Doe", "Pay Date": "2026-04-15", "Regular Hours": "0", "Overtime Hours": "0", "Regular Pay": "$600.00", "Cash Tips": "$100.00", "Credit Card Tips": "$400.00" },
    ];
    const tcRaw = [
      { "Team Member": "Jane Doe", Date: "2026-04-15", "Paid Hours": "80" },
    ];
    const mergedSq = mergeSquareTimecards(sqRaw, tcRaw, sqMap.employeeKey, sqMap.payDate);
    const normSq = mapRowsToNormalized(mergedSq, sqMap, "beauty");
    expect(normSq[0].tipped_hours).toBe(80);
    expect(normSq[0].cash_wages_excl_tips).toBe(600);
    expect(normSq[0].reported_fica_tips).toBe(500);

    // 2. Gusto
    const gustoHeaders = ["Employee Name", "Check Date", "Regular Hours", "Overtime Hours", "Regular Earnings", "Cash Tips", "Paycheck Tips"];
    const guMap = inferColumnMapping(gustoHeaders, "gusto");
    const normGu = mapRowsToNormalized(
      [{ "Employee Name": "Alex", "Check Date": "04/30/2026", "Regular Hours": "70", "Overtime Hours": "5", "Regular Earnings": "550", "Cash Tips": "80", "Paycheck Tips": "420" }],
      guMap,
      "beauty"
    );
    expect(normGu[0].tipped_hours).toBe(75);
    expect(normGu[0].reported_fica_tips).toBe(500);
    expect(parsePayDateToMonth(normGu[0].pay_date)).toBe("2026-04");

    // 3. ADP RUN
    const adpHeaders = ["Employee Name", "Payroll Check Date", "Reg Hours", "O/T Hours", "Reg Earnings", "Cash Tips", "CC Tips"];
    const adpMap = inferColumnMapping(adpHeaders, "adp");
    const normAdp = mapRowsToNormalized(
      [{ "Employee Name": "Sam", "Payroll Check Date": "2026-06-15", "Reg Hours": "100", "O/T Hours": "10", "Reg Earnings": "1500", "Cash Tips": "200", "CC Tips": "1800" }],
      adpMap,
      "food_bev"
    );
    expect(normAdp[0].tipped_hours).toBe(110);
    expect(normAdp[0].reported_fica_tips).toBe(2000);

    // 4. Toast with BOH department exclusion
    const toastHeaders = ["Employee", "Check Date", "Job/Department", "Hours", "Base Wages", "Declared Cash Tips", "Credit Card Tips"];
    const toastMap = inferColumnMapping(toastHeaders, "toast");
    const normToast = mapRowsToNormalized(
      [
        { Employee: "Cook 1", "Check Date": "2026-07-15", "Job/Department": "BOH Kitchen", Hours: "80", "Base Wages": "1600", "Declared Cash Tips": "0", "Credit Card Tips": "0" },
        { Employee: "Waiter 1", "Check Date": "2026-07-15", "Job/Department": "FOH Server", Hours: "80", "Base Wages": "450", "Declared Cash Tips": "150", "Credit Card Tips": "950" },
      ],
      toastMap,
      "food_bev",
      new Set(["BOH Kitchen"])
    );
    expect(normToast).toHaveLength(1);
    expect(normToast[0].employee_key).toBe("Waiter 1");
    expect(normToast[0].reported_fica_tips).toBe(1100);
  });
});
