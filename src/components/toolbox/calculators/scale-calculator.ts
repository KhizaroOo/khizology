import { field as f, type Calculator, type Row } from "./measurement.ts";
const choices = [
  [0, "Custom"],
  [20, "1:20"],
  [50, "1:50"],
  [100, "1:100"],
  [200, "1:200"],
  [500, "1:500"],
  [96, "⅛ inch = 1 foot"],
  [48, "¼ inch = 1 foot"],
  [24, "1:24"],
  [43, "1:43"],
  [72, "1:72"],
  [87, "HO · 1:87"],
  [0.5, "2:1 enlargement"],
] as const;
export default {
  prompt: "How long should this measurement be on the drawing?",
  hint: "Check the units before entering lengths. To find an unknown scale, measure the same line on paper and in real life.",
  core: 5,
  fields: [
    f("mode", "Calculate", 1, "", {
      choices: [
        [1, "Drawing length"],
        [2, "Real length"],
        [3, "Scale from two lengths"],
      ],
    }),
    f("preset", "Drawing to reality", 50, "", {
      zero: true,
      choices,
      visible: (v) => v.mode !== 3,
    }),
    f("ratio", "Custom 1 to", 50, "", {
      visible: (v) => !v.preset && v.mode !== 3,
    }),
    f("real", "Real length", 10, "length", { visible: (v) => v.mode !== 2 }),
    f("paper", "Drawing length", 2.4, "smallLength", {
      visible: (v) => v.mode !== 1,
    }),
  ],
  formula:
    "Use matching units before dividing real length by drawing length. For a 1:N scale divide real length by N. For an enlargement N is less than one.",
  limit:
    "Linear measurements only. Verify a known distance on the final print because page scaling can change the ratio. Model scales are examples.",
  source: [
    "USGS · map scales",
    "https://ngmdb.usgs.gov/ngmdb/ngmdb_help_comp.html",
  ],
  calculate(v) {
    const n = v.mode === 3 ? (v.real * 12) / v.paper : v.preset || v.ratio,
      real = v.mode === 2 ? (v.paper * n) / 12 : v.real,
      paper = v.mode === 1 ? (real * 12) / n : v.paper;
    const rows: Row[] = [
      ["Drawing length", paper, "smallLength"],
      ["Real length", real, "length"],
      ["Scale denominator (1:N)", n, ""],
      ["Drawing as share of reality", 100 / n, "%"],
    ];
    const [headline] = rows.splice(v.mode - 1, 1);
    return {
      headline,
      rows,
      action:
        (n < 1
          ? "Enlargement. "
          : n === 1
            ? "Full size. "
            : "Reduced drawing. ") +
        "Print at actual size and check a reference line before measuring.",
    };
  },
} satisfies Calculator;
