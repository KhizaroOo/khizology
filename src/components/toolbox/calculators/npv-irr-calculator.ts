import { field as f, type Calculator, type Row } from "./measurement.ts";
const flow = (i: number) =>
  f("flow" + i, "Cash flow " + i, 4000, "money", {
    min: -1e9,
    visible: (v) => i <= v.count,
  });
const date = (i: number) =>
  f(
    "date" + i,
    i ? "Date of flow " + i : "Investment date",
    20454 + i * 365,
    "",
    {
      kind: "date",
      integer: true,
      min: -25567,
      max: 2932896,
      visible: (v) => !!v.dated && i <= v.count,
    },
  );
export default {
  prompt: "Do future cash flows cover your initial investment?",
  core: 6,
  hint: "Enter the initial cost as positive. Later receipts are positive and expenses negative. Expand assumptions for dates or additional flows.",
  fields: [
    f("cost", "Initial outlay", 10000, "money"),
    f("rate", "Annual hurdle rate", 8, "%", { zero: true, max: 1000 }),
    f("count", "Future cash flows", 3, "", { integer: true, max: 10 }),
    ...[1, 2, 3].map((i) => flow(i)),
    f("dated", "Timing", 0, "", {
      zero: true,
      choices: [
        [0, "Annual periods"],
        [1, "Actual dates / 365"],
      ],
    }),
    date(0),
    ...Array.from({ length: 10 }, (_, i) => i + 1).flatMap((i) =>
      i <= 3 ? [date(i)] : [flow(i), date(i)],
    ),
  ],
  formula:
    "Subtract the initial outlay from the sum of future cash flows discounted by elapsed years. For dated flows use actual days divided by 365. Solve for zero net present value only with one sign change.",
  limit:
    "Annual or dated estimates for up to ten future flows. IRR search spans −99.99% to 10,000%. Multiple sign changes can produce several roots. Discounted payback uses the first nonnegative closing balance and can reverse.",
  source: [
    "Microsoft · XNPV",
    "https://support.microsoft.com/en-us/excel/functions/xnpv-function",
  ],
  references: [
    [
      "Microsoft · NPV",
      "https://learn.microsoft.com/en-us/dotnet/api/microsoft.visualbasic.financial.npv",
    ],
  ],
  calculate(v) {
    let last = 0,
      positive = false,
      multiple = false,
      payback = 0,
      net = -v.cost;
    const flows = Array.from({ length: v.count }, (_, i) => {
      const j = i + 1,
        t = v.dated ? (v["date" + j] - v.date0) / 365 : j,
        amount = v["flow" + j];
      if (t <= last || t > 150)
        throw Error("Use increasing dates within 150 years of the outlay.");
      last = t;
      if (amount > 0) positive = true;
      if (positive && amount < 0) multiple = true;
      net += amount / (1 + v.rate / 100) ** t;
      if (net >= 0 && !payback) payback = t;
      return { amount, t };
    });
    const pv = (r: number) =>
      flows.reduce((s, x) => s + x.amount / (1 + r) ** x.t, -v.cost);
    let lo = -0.9999,
      hi = 100;
    const solve = positive && !multiple && pv(lo) >= 0 && pv(hi) <= 0;
    if (solve)
      for (let i = 0; i < 90; i++) {
        const mid = (lo + hi) / 2;
        if (pv(mid) > 0) lo = mid;
        else hi = mid;
      }
    const rows: Row[] = [
      ["Present value of future flows", net + v.cost, "money"],
    ];
    if (solve) rows.push([v.dated ? "XIRR" : "IRR", 50 * (lo + hi), "%"]);
    if (payback) rows.push(["First discounted recovery", payback, "years"]);
    return {
      headline: [
        v.dated ? "Dated net present value" : "Net present value",
        net,
        "money",
      ],
      rows,
      action:
        (net > 0.005
          ? "Present value exceeds the outlay."
          : net < -0.005
            ? "Present value falls short of the outlay."
            : "At break-even to the nearest cent.") +
        (!payback ? " No discounted recovery in this horizon." : "") +
        (multiple
          ? " Multiple sign changes. IRR withheld because it may be ambiguous."
          : !solve
            ? " No IRR in the search range."
            : " Compare the return with your hurdle rate."),
    };
  },
} satisfies Calculator;
