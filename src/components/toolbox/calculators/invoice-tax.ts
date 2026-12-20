import {
  field,
  type Calculator,
  type Row,
  type Values,
} from "./measurement.ts";
function scaled(n: number, factor: number) {
  const x = n * factor;
  if (Math.abs(x - Math.round(x)) > 1e-6)
    throw Error(
      "Use up to two decimals for money and four for percentage rates.",
    );
  return BigInt(Math.round(x));
}
export function invoice(gst: boolean): Calculator {
  const lines = Array.from({ length: 8 }, (_, i) => {
    const n = i + 1,
      visible = (v: Values) => v.count >= n;
    return [
      field("amount" + n, "Line " + n + " amount", i ? NaN : 100, "money", {
        visible,
      }),
      field("taxable" + n, "Line " + n + " treatment", 1, "", {
        zero: true,
        visible,
        choices: [
          [1, "Taxable"],
          [0, "No tax on this line"],
        ],
      }),
    ];
  }).flat();
  return {
    prompt: gst
      ? "How much Australian or New Zealand GST is in this invoice?"
      : "How much of this US purchase is sales tax?",
    hint: gst
      ? "Choose the country first. Enter each line in its local currency."
      : "Use the combined rate for your location and sale date. The example is not a rate lookup.",
    core: 20,
    fields: [
      ...lines.slice(0, 1),
      ...(gst
        ? [
            field("region", "Country", 1, "", {
              choices: [
                [1, "Australia · 10%"],
                [2, "New Zealand · 15%"],
              ],
            }),
          ]
        : [
            field("state", "State rate", 6, "%", { zero: true, max: 100 }),
            field("local", "Local and district rates combined", 2.25, "%", {
              zero: true,
              max: 100,
            }),
          ]),
      field("mode", "Amounts entered", 1, "", {
        choices: [
          [1, "Before tax"],
          [2, "Including tax"],
        ],
      }),
      field("count", "Invoice lines", 1, "", { integer: true, max: 8 }),
      ...lines.slice(1),
    ],
    formula:
      "Apply the rate to each taxable line before tax. For tax-inclusive amounts, divide the gross times the rate by 100 plus the percentage rate. Round tax half up to cents on each line before totaling.",
    limit: gst
      ? "Standard rates only. Australia 10% since July 2000 and New Zealand 15% since October 2010. Select no tax yourself for lines without GST. No classification, credits or filing advice."
      : "Enter applicable rates. No address lookup, taxability decisions or filing advice. Assumes all taxable lines share one additive rate. Local rules and receipt rounding can differ.",
    source: gst
      ? [
          "ATO · GST",
          "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst",
        ]
      : [
          "California CDTFA · district tax example",
          "https://cdtfa.ca.gov/industry/local-and-district-retailer-taxes/district-tax.htm",
        ],
    references: gst
      ? [
          [
            "Inland Revenue · charging GST",
            "https://www.ird.govt.nz/gst/charging-gst",
          ],
        ]
      : [],
    calculate(v) {
      const rate = gst ? (v.region === 1 ? 10 : 15) : v.state + v.local;
      if (rate > 100) throw Error("Check the combined percentage.");
      const r = scaled(rate, 10000),
        denom = 1000000n + (v.mode === 2 ? r : 0n);
      let tax = 0,
        net = 0,
        exempt = 0;
      const rows: Row[] = [];
      for (let n = 1; n <= v.count; n++) {
        const amount = scaled(v["amount" + n], 100),
          due = v["taxable" + n] ? (amount * r + denom / 2n) / denom : 0n;
        tax += Number(due);
        net += Number(amount - (v.mode === 2 ? due : 0n));
        if (!v["taxable" + n]) exempt += Number(amount);
        rows.push(["Line " + n + " tax", Number(due) / 100, "money"]);
      }
      return {
        headline:
          v.mode === 1
            ? ["Total including tax", (net + tax) / 100, "money"]
            : ["Total before tax", net / 100, "money"],
        rows: [
          ["Rate on taxable lines", rate, "%"],
          ["Total tax", tax / 100, "money"],
          ["Untaxed items", exempt / 100, "money"],
          ...rows,
        ],
        split: {
          label: "Invoice total",
          parts: [
            ["Before tax", net / 100, "money"],
            ["Tax", tax / 100, "money"],
          ],
        },
        action:
          "Reconcile each line against your receipt. A difference of a cent may reflect invoice-level rounding.",
      };
    },
  };
}
