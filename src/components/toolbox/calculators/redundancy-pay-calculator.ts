import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  hint: "Use completed years and gross weekly pay for England, Scotland or Wales.",
  prompt: "What is my estimated statutory redundancy pay in Great Britain?",
  core: 3,
  fields: [
    f("age", "Age on relevant date", 45, "years", {
      min: 16,
      max: 110,
      integer: true,
    }),
    f("service", "Full continuous years", 12, "years", {
      zero: true,
      integer: true,
    }),
    f("pay", "Gross weekly pay", 800, "money"),
  ],
  formula:
    "Count up to 20 completed years backwards. Each year starting below age 22 earns half a week, ages 22 to 40 earn one and ages 41 onwards earn one and a half.",
  limit:
    "Great Britain from 6 April 2026 using the £751 weekly cap. Assumes eligible employees and the correct relevant date. Excludes enhanced terms, tax and notice pay. The first £30,000 of combined qualifying redundancy and severance payments is usually tax-free. Northern Ireland has separate limits.",
  source: [
    "GOV.UK statutory pay",
    "https://www.gov.uk/redundancy-your-rights/redundancy-pay",
  ],
  references: [
    ["GOV.UK termination payments and tax", "https://www.gov.uk/termination-payments-and-tax-when-you-leave-a-job/what-you-pay-tax-and-national-insurance-on"],
    [
      "Acas eligibility and pay",
      "https://www.acas.org.uk/your-rights-during-redundancy/redundancy-pay",
    ],
    [
      "Northern Ireland rules",
      "https://www.nidirect.gov.uk/articles/your-rights-if-made-redundant",
    ],
  ],
  calculate({ age, service, pay }) {
    if (service > age - 13) throw Error("Check age and service. This estimate covers employment starting at age 13 or later.");
    const rate = Math.min(pay, 751),
      years = service < 2 ? 0 : Math.min(service, 20),
      rows: Row[] = [];
    let weeks = 0;
    for (let i = 1; i <= years; i++) {
      const a = age - i,
        w = a < 22 ? 0.5 : a < 41 ? 1 : 1.5;
      weeks += w;
      rows.push(["Age " + a + " · " + w + " weeks", rate * w, "money"]);
    }
    return {
      headline: ["Estimated statutory pay", weeks * rate, "money"],
      rows: [
        ["Weekly pay used", rate, "money"],
        ["Qualifying weeks", weeks, ""],
        ["Service counted", years, "years"],
        ...rows,
      ],
      action: years
        ? "Confirm your relevant date and check your contract for enhanced pay."
        : "The statutory calculation requires two full years of continuous employment.",
    };
  },
} satisfies Calculator;
