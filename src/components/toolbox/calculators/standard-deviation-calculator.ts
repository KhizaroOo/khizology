import {
  field as f,
  type Calculator,
  type Row,
} from "./measurement.ts";
const sample = "2, 4, 4, 4, 5, 5, 7, 9";
function list(s: string) {
  const parts = s
    .trim()
    .split(/[,;]|\s+/)
    .filter(Boolean);
  if (
    !parts.length ||
    parts.length > 1000 ||
    parts.some(
      (x) =>
        !/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(x) || Math.abs(Number(x)) > 1e12,
    )
  )
    throw Error(
      "Enter 1 to 1,000 decimal numbers up to one trillion in magnitude.",
    );
  return parts.map(Number);
}
export default {
  hint: "Paste up to 1,000 numbers. Add optional weights below for a weighted mean.",
  prompt: "How far do my values spread around the average?",
  core: 1,
  fields: [
    f("data", "Values separated by commas, spaces or new lines", 1, "", {
      literal: sample,
      multiline: true,
    }),
    f("weights", "Optional weights in the same order", 1, "", {
      literal: "",
      multiline: true,
    }),
  ],
  formula:
    "Divide the sum of squared deviations from the mean by n for a population or n minus one for a sample. Take the square root. Quartiles use linear interpolation at (n minus one) times p.",
  limit:
    "Use decimal points and no thousands separators. Weights affect the weighted mean only. Standard error assumes independent observations.",
  source: [
    "NIST measures of scale",
    "https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm",
  ],
  calculate(_v, t = {}) {
    const data = list(t.data ?? sample),
      n = data.length,
      mean = data.reduce((a, b) => a + b) / n,
      ss = data.reduce((s, x) => s + (x - mean) ** 2, 0),
      pop = Math.sqrt(ss / n);
    const rows: Row[] = [
      ["Count", n, ""],
      ["Mean", mean, ""],
      ["Population SD", pop, ""],
    ];
    if (t.weights?.trim()) {
      const w = list(t.weights),
        sum = w.reduce((a, b) => a + b);
      if (w.length !== n || w.some((x) => x < 0) || !sum)
        throw Error(
          "Match each value with a non-negative weight and use a positive total.",
        );
      rows.unshift([
        "Weighted mean",
        data.reduce((s, x, i) => s + x * w[i], 0) / sum,
        "",
      ]);
    }
    data.sort((a, b) => a - b);
    function q(p: number) {
      const i = (n - 1) * p;
      return (
        data[Math.floor(i)] +
        (i % 1) * (data[Math.ceil(i)] - data[Math.floor(i)])
      );
    }
    const counts = new Map<number, number>();
    for (const x of data) counts.set(x, (counts.get(x) ?? 0) + 1);
    const peak = Math.max(...counts.values());
    if (n > 1) rows.push(["Standard error", Math.sqrt(ss / (n * (n - 1))), ""]);
    return {
      headline:
        n > 1
          ? ["Sample SD", Math.sqrt(ss / (n - 1)), ""]
          : ["Population deviation", pop, ""],
      rows: [
        ...rows,
        ["Median", q(0.5), ""],
        ["Lower quartile", q(0.25), ""],
        ["Upper quartile", q(0.75), ""],
        ["Range", data[n - 1] - data[0], ""],
      ],
      details: [
        [
          "Mode",
          peak === 1
            ? "No repeats"
            : [...counts]
                .filter((x) => x[1] === peak)
                .map((x) => x[0])
                .join(", "),
        ],
      ],
      localDetails: true,
      action:
        n > 1
          ? "Use population SD for a complete group and sample SD when estimating spread from a subset."
          : "Add another observation for sample deviation.",
    };
  },
} satisfies Calculator;
