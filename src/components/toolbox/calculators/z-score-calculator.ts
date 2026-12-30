import {
  field as f,
  type Calculator,
  type Row,
  type Unit,
  type Plot,
} from "./measurement.ts";
// Integrate the small tail directly so a large positive z does not lose its p-value to subtraction.
function upper(z: number): number {
  if (z === 0) return 0.5;
  if (z < 0) return 1 - upper(-z);
  const h = (12 - z) / 512;
  let s = 0;
  for (let i = 0; i <= 512; i++) {
    const x = z + i * h;
    s += (i === 0 || i === 512 ? 1 : i % 2 ? 4 : 2) * Math.exp((-x * x) / 2);
  }
  return (s * h) / (3 * Math.sqrt(2 * Math.PI));
}
function quantile(p: number) {
  let a = -8,
    b = 8;
  for (let i = 0; i < 55; i++) {
    const m = (a + b) / 2;
    if (upper(-m) < p) a = m;
    else b = m;
  }
  return (a + b) / 2;
}
export default {
  prompt: "Where does this value fall on a normal curve?",
  hint: "Choose the tail before interpreting a p-value. Two-sided inversion returns both possible signs.",
  core: 12,
  fields: [
    f("mode", "Start with", 1, "", {
      choices: [
        [1, "Observed value"],
        [2, "Z-score"],
        [3, "Percentile"],
        [4, "P-value"],
        [5, "Mean confidence interval"],
        [6, "Proportion interval"],
      ],
    }),
    f("x", "Observed value", 120, "", {
      min: -1e9,
      visible: (v) => v.mode === 1,
    }),
    f("z", "Z-score", 1.96, "", {
      min: -8,
      max: 8,
      visible: (v) => v.mode === 2,
    }),
    f("pct", "Percentile", 95, "%", {
      max: 99.999999,
      min: 0.000001,
      visible: (v) => v.mode === 3,
    }),
    f("p", "P-value", 0.05, "", {
      min: 1e-10,
      max: 1,
      visible: (v) => v.mode === 4,
    }),
    f("tail", "Tail", 2, "", {
      choices: [
        [1, "Lower"],
        [2, "Two-sided"],
        [3, "Upper"],
      ],
      visible: (v) => v.mode < 5,
    }),
    f("mean", "Distribution mean", 100, "", {
      min: -1e9,
      visible: (v) => v.mode < 5,
    }),
    f("avg", "Sample mean", 50, "", {
      min: -1e9,
      visible: (v) => v.mode === 5,
    }),
    f("sd", "Known population SD", 10, "", { visible: (v) => v.mode !== 6 }),
    f("n", "Sample count", 100, "", {
      integer: true,
      visible: (v) => v.mode >= 5,
    }),
    f("success", "Successes", 50, "", {
      zero: true,
      integer: true,
      visible: (v) => v.mode === 6,
    }),
    f("level", "Confidence", 95, "", {
      choices: [
        [90, "90%"],
        [95, "95%"],
        [99, "99%"],
      ],
      visible: (v) => v.mode >= 5,
    }),
  ],
  formula:
    "Subtract the mean and divide by standard deviation. Integrate the standard normal density for tail areas. For a known population deviation use z times the standard error. For a proportion use the Wilson score interval.",
  limit:
    "Normal model, independent observations and z from −8 to 8. Mean intervals assume known population deviation. A p-value is a tail probability under a stated null model, not the probability that the null is true.",
  source: [
    "NIST · normal distribution",
    "https://itl.nist.gov/div898/handbook/eda/section3/eda3661.htm",
  ],
  references: [
    [
      "NIST · proportion intervals",
      "https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm",
    ],
  ],
  calculate(v) {
    if (v.mode >= 5) {
      const z = quantile(0.5 + v.level / 200),
        n = v.n,
        p = v.success / n,
        prop = v.mode === 6;
      if (prop && p > 1) throw Error("Successes exceed the sample count.");
      const k = (z * z) / n,
        center = prop ? (p + k / 2) / (1 + k) : v.avg,
        half = prop
          ? (z * Math.sqrt((p * (1 - p) + k / 4) / n)) / (1 + k)
          : (z * v.sd) / Math.sqrt(n),
        unit: Unit = prop ? "%" : "";
      return {
        headline: prop
          ? ["Observed proportion", p * 100, "%"]
          : ["Sample mean", v.avg, ""],
        rows: [
          [
            "Lower limit",
            prop ? 100 * Math.max(0, center - half) : center - half,
            unit,
          ],
          [
            "Upper limit",
            prop ? 100 * Math.min(1, center + half) : center + half,
            unit,
          ],
          ["Critical z", z, ""],
        ],
        action: prop
          ? "Use the Wilson bounds for an independent binary sample."
          : "For unknown population spread, consider a t interval instead.",
      };
    }
    if (v.mode === 4 && v.tail !== 2 && v.p === 1)
      throw Error("A one-sided probability of one has no finite z-score.");
    const z =
      v.mode === 4 && v.p === 1 ? 0 :
      v.mode === 1
        ? (v.x - v.mean) / v.sd
        : v.mode === 2
          ? v.z
          : v.mode === 3
            ? quantile(v.pct / 100)
            : v.tail === 2
              ? -quantile(v.p / 2)
              : v.tail === 1
                ? quantile(v.p)
                : -quantile(v.p);
    if (Math.abs(z) > 8)
      throw Error("This normal approximation supports z from −8 to 8.");
    const p =
        v.tail === 1
          ? upper(-z)
          : v.tail === 3
            ? upper(z)
            : 2 * upper(Math.abs(z)),
      both = v.mode === 4 && v.tail === 2 && z !== 0;
    const rows: Row[] = [
      ["Percentile", 100 * upper(-z), "%"],
      ["Tail probability", p, "probability"],
      ["Value on input scale", v.mean + v.sd * z, ""],
    ];
    if (both)
      rows.push(["Other z", -z, ""], ["Other value", v.mean - v.sd * z, ""]);
    const tail = (x: number) =>
      v.tail === 1
        ? x <= z
        : v.tail === 3
          ? x >= z
          : Math.abs(x) >= Math.abs(z);
    const points: Plot["points"] = [],
      shade: Plot["points"] = [];
    for (let i = 0; i <= 240; i++) {
      const x = (i - 120) / 15,
        y = 132 - 118 * Math.exp((-x * x) / 2);
      points.push([30 + i, y]);
      shade.push([30 + i, tail(x) ? y : 132]);
    }
    return {
      headline: [both ? "Positive z" : "Z-score", z, ""],
      rows,
      plots: [
        {
          label: "Standard normal density · selected tail area (schematic)",
          points,
          shade,
        },
      ],
      action:
        "Use the numerical tail area for very small probabilities. Check the direction of your hypothesis before choosing a tail.",
    };
  },
} satisfies Calculator;
