import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  hint: "Enter the subtotal before tax. Add tax, service and personal items below.",
  prompt: "How much should each person pay including tip?",
  core: 3,
  fields: [
    f("bill", "Subtotal before tax and service", 80, "money"),
    f("tip", "Extra tip", 15, "%", { zero: true }),
    f("n", "People", 3, "", { integer: true, max: 1000 }),
    f("tax", "Tax amount", 0, "money", { zero: true }),
    f("service", "Service already charged", 0, "money", { zero: true }),
    f("basis", "Tip basis", 1, "", {
      choices: [
        [1, "Before tax"],
        [2, "After tax"],
      ],
    }),
    f("extra", "Items in subtotal paid only by person one", 0, "money", {
      zero: true,
      visible: (v) => v.n > 1,
    }),
    f("round", "Payment rounding", 1, "", {
      choices: [
        [1, "Exact split to cents"],
        [2, "Round each payment up to whole currency"],
      ],
    }),
  ],
  formula:
    "Apply the tip to the selected base excluding service. Allocate tax, service and tip in proportion to food shares. Distribute spare cents to the first payers.",
  limit:
    "Use two-decimal currencies. Check service charges before tipping. Local customs vary and no tip is required by this model.",
  source: [
    "OpenStax percent applications",
    "https://openstax.org/books/prealgebra-2e/pages/6-2-solve-general-applications-of-percent",
  ],
  calculate(v) {
    const c = (x: number) => Math.round(x * 100),
      b = c(v.bill),
      n = v.n,
      e = n > 1 ? c(v.extra) : 0;
    if (!b || e > b)
      throw Error("Use a positive subtotal covering all personal items.");
    const tip = Math.round(
        ((b + (v.basis === 2 ? c(v.tax) : 0)) * v.tip) / 100,
      ),
      total = b + c(v.tax) + c(v.service) + tip,
      personal = Math.round((total * e) / b),
      each = Math.floor((total - personal) / n),
      rem = (total - personal) % n;
    const pay = (a: number) => (v.round === 2 ? Math.ceil(a / 100) : a / 100);
    const first = pay(personal + each + Number(rem > 0)),
      high = Math.max(0, rem - 1),
      low = n - 1 - high,
      sum = first + high * pay(each + 1) + low * pay(each);
    const rows: Row[] = [
      ["Tip before rounding payments", tip / 100, "money"],
      ["Total collected", sum, "money"],
      ["Extra from rounding", sum - total / 100, "money"],
    ];
    if (high) rows.push(["Next " + high + " each", pay(each + 1), "money"]);
    if (low) rows.push(["Remaining " + low + " each", pay(each), "money"]);
    return {
      headline: ["Person one pays", first, "money"],
      rows,
      action:
        "Check the total collected against the bill before deciding how to handle any extra.",
    };
  },
} satisfies Calculator;
