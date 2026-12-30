import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  hint: "Use a recorded set of 1 to 15 reps. For metric plates you can change the rounding step to 2.5 kg.",
  prompt: "How do three one-rep max estimates compare?",
  core: 2,
  fields: [
    f("load", "Weight lifted", 150, "weight"),
    f("reps", "Repetitions completed", 5, "", { max: 15, integer: true }),
    f("step", "Table rounding step", 5, "weight"),
  ],
  formula:
    "Epley uses load times (1 + reps/30), Brzycki uses load times 36/(37 minus reps), and Lombardi uses load times reps raised to 0.1.",
  limit:
    "Descriptive estimates for a hard set, not training instructions. Accuracy depends on the lift and declines for high repetitions. One rep uses the observed load.",
  source: [
    "Bench press prediction study",
    "https://pubmed.ncbi.nlm.nih.gov/7500624/",
  ],
  references: [
    ["LeSuer et al. · bench press, squat and deadlift (PDF)", "https://paulogentil.com/pdf/The%20Accuracy%20of%20Prediction%20Equations%20for%20Estimating%201-RM%20Performance%20in%20the%20Bench%20Press%2C%20Squat%2C%20and%20Deadlift.pdf"],
  ],
  calculate({ load: x, reps: r, step }) {
    if (!Number.isFinite(step) || step <= 0) throw Error("Enter a positive rounding step.");
    const a = r === 1 ? x : x * (1 + r / 30),
      b = (x * 36) / (37 - r),
      c = x * r ** 0.1,
      avg = (a + b + c) / 3;
    const rows: Row[] = [
      ["Epley", a, "weight"],
      ["Brzycki", b, "weight"],
      ["Lombardi", c, "weight"],
      ["Model spread", Math.max(a, b, c) - Math.min(a, b, c), "weight"],
    ];
    for (let p = 50; p <= 95; p += 5)
      rows.push([
        p + "% rounded",
        Math.round((avg * p) / 100 / step) * step,
        "weight",
      ]);
    return {
      headline: ["Mean estimate", avg, "weight"],
      rows,
      action:
        r > 10
          ? "Above ten reps, treat the estimate as especially uncertain."
          : "Compare the spread before interpreting small differences. The rounded table uses the mean.",
    };
  },
} satisfies Calculator;
