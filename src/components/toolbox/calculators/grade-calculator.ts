import { field as f, type Calculator, type Row } from "./measurement.ts";
const pct = { zero: true, max: 100 };
export default {
  prompt:
    "What grade do you have now and what is needed on the remaining work?",
  hint: "Enter only graded categories. The remaining weight can be a final exam or several assignments.",
  core: 18,
  fields: [
    f("target", "Target grade", 85, "%", pct),
    f("count", "Completed categories", 2, "", { max: 8, integer: true }),
    ...Array.from({ length: 8 }, (_, i) => [
      f("score" + i, "Score " + (i + 1), i ? 90 : 80, "%", {
        ...pct,
        visible: (v) => i < v.count,
      }),
      f("weight" + i, "Weight " + (i + 1), i ? 30 : 40, "%", {
        max: 100,
        visible: (v) => i < v.count,
      }),
    ]).flat(),
    ...["A", "B", "C", "D"].map((letter, i) =>
      f(letter, "Minimum for " + letter, 90 - i * 10, "%", pct),
    ),
  ],
  formula:
    "Sum each score times its weight. Divide by completed weight for the current grade. Divide the points still needed by the remaining weight fraction for the required average.",
  limit:
    "Assumes a 100% course without extra credit or dropped scores. Curves and plus/minus cutoffs vary. Edit the example letter cutoffs to match your school. A final exam target assumes the exam is all remaining work.",
  source: [
    "Lone Star College · weighted gradebook",
    "https://vtac.lonestar.edu/help/a128",
  ],
  calculate(v) {
    let w = 0,
      p = 0;
    for (let i = 0; i < v.count; i++) {
      w += v["weight" + i];
      p += (v["weight" + i] * v["score" + i]) / 100;
    }
    if (w > 100 + 1e-9) throw Error("Completed weights exceed 100%.");
    if (!(v.A > v.B && v.B > v.C && v.C > v.D))
      throw Error("Letter cutoffs must decrease from A through D.");
    const left = Math.max(0, 100 - w),
      grade = (p * 100) / w,
      letter = ["A", "B", "C", "D"].find((k) => grade + 1e-10 >= v[k]) ?? "F",
      need = Math.max(0, v.target - p),
      possible = need <= left + 1e-10;
    const rows: Row[] = [
      ["Course points earned", p, "%"],
      ["Best possible final", p + left, "%"],
    ];
    if (left > 1e-9 && possible)
      rows.push([
        "Required average on remaining work",
        Math.min(100, (100 * need) / left),
        "%",
      ]);
    return {
      headline: ["Current grade · " + letter, grade, "%"],
      rows,
      split: {
        label: "Course weight",
        parts: [
          ["Completed", w, "%"],
          ["Remaining", left, "%"],
        ],
      },
      action: !possible
        ? "Even full marks fall short of the target. Check the weights or adjust the goal."
        : need < 1e-10
          ? "You have enough course points to meet this target. Check minimum exam requirements."
          : "The target is possible. Use the required average for your final if it is the only work left.",
    };
  },
} satisfies Calculator;
