import { field as f, type Calculator, type Unit } from "./measurement.ts";
export default {
  prompt: "How much statutory leave does this work pattern earn?",
  hint: "Great Britain estimates. Use the Northern Ireland guidance for NI. Choose a full year, a start or leaving period, or one irregular pay period.",
  core: 10,
  fields: [
    f("mode", "Work pattern", 1, "", {
      choices: [
        [1, "Regular days"],
        [2, "Fixed hours"],
        [3, "Regular shift cycle"],
        [4, "Irregular / part-year"],
      ],
    }),
    f("days", "Days per week", 3, "", { max: 7, visible: (v) => v.mode < 3 }),
    f("hours", "Weekly hours", 24, "hours", {
      max: 168,
      visible: (v) => v.mode === 2,
    }),
    f("shifts", "Equal shifts per cycle", 4, "", {
      integer: true,
      visible: (v) => v.mode === 3,
    }),
    f("cycle", "Calendar days in cycle", 8, "days", {
      integer: true,
      visible: (v) => v.mode === 3,
    }),
    f("worked", "Hours worked this pay period", 30, "hours", {
      visible: (v) => v.mode === 4,
      zero: true,
    }),
    f("period", "Period", 1, "", {
      choices: [
        [1, "Full leave year"],
        [2, "Starter staying to year end"],
        [3, "Leaver (including starter)"],
      ],
      visible: (v) => v.mode !== 4,
    }),
    f("months", "Months started in leave year", 6, "months", {
      integer: true,
      max: 12,
      visible: (v) => v.mode !== 4 && v.period === 2,
    }),
    f("employed", "Calendar days employed this year", 182, "days", {
      integer: true,
      max: 366,
      visible: (v) => v.mode !== 4 && v.period === 3,
    }),
    f("year", "Days in leave year", 365, "days", {
      choices: [
        [365, "365"],
        [366, "366"],
      ],
      visible: (v) => v.mode !== 4 && v.period === 3,
    }),
    f("bank", "Bank holidays", 1, "", {
      choices: [
        [1, "Included in entitlement"],
        [2, "Extra under contract"],
      ],
      visible: (v) => v.mode !== 4,
    }),
    f("used", "Bank holiday days or shifts in this period", 0, "", {
      zero: true,
      visible: (v) => v.mode !== 4,
    }),
  ],
  formula:
    "Regular work uses 5.6 weeks capped at 28 average days or shifts. Starters use twelfths rounded up to a half day. Leavers use calendar days employed divided by days in the leave year. Fixed hours use the average day.",
  limit:
    "Great Britain only. For qualifying irregular-hours and part-year workers in leave years starting from 1 April 2024, round 12.07% of hours worked per pay period to the nearest hour, halves up. This is one period before any annual cap. Excludes sick or family leave adjustments, carry-over and pay. Never round statutory leave down.",
  source: [
    "GOV.UK · holiday entitlement",
    "https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement",
  ],
  references: [
    ["GOV.UK · holiday entitlement reforms","https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024"],
    [
      "GOV.UK · working patterns",
      "https://www.gov.uk/government/publications/calculating-holiday-entitlement-for-workers/how-to-calculate-holiday-entitlement-for-workers-on-different-types-of-contract",
    ],
    [
      "NI Direct · Northern Ireland",
      "https://www.nidirect.gov.uk/articles/holiday-entitlements",
    ],
  ],
  calculate(v) {
    if (v.mode === 4) {
      const raw = (v.worked * 1207) / 10000;
      return {
        headline: ["Earned this pay period", Math.floor(raw + 0.5), "hours"],
        rows: [["Before rounding", raw, "hours"]],
        action:
          "Round each pay period separately and confirm the annual balance with payroll.",
      };
    }
    if (v.mode === 3 && v.shifts > v.cycle)
      throw Error("Use at most one shift per calendar day.");
    if (v.period === 3 && v.employed > v.year)
      throw Error("Employed days exceed the leave year.");
    const weekly = v.mode === 3 ? (v.shifts * 7) / v.cycle : v.days,
      annual = Math.min(28, weekly * 5.6),
      raw =
        v.period === 1
          ? annual
          : v.period === 2
            ? Math.ceil((annual * v.months) / 6 - 1e-10) / 2
            : (annual * v.employed) / v.year,
      k = v.mode === 2 ? v.hours / v.days : 1,
      unit: Unit = v.mode === 2 ? "hours" : v.mode === 3 ? "" : "days";
    if (v.bank === 1 && v.used > raw + 1e-9)
      throw Error(
        "Included holidays exceed the estimate. Check the contract and period.",
      );
    return {
      headline: [
        v.mode === 3 ? "Statutory shifts" : "Statutory leave",
        raw * k,
        unit,
      ],
      rows: [
        ["Full year before proration", annual * k, unit],
        [
          "Including contractual extras",
          (raw + (v.bank === 2 ? v.used : 0)) * k,
          unit,
        ],
        [
          "After listed holidays",
          Math.max(0, raw - (v.bank === 1 ? v.used : 0)) * k,
          unit,
        ],
      ],
      action:
        "Only count bank holidays that would otherwise be working days. Check contract enhancements and rounding with payroll.",
    };
  },
} satisfies Calculator;
