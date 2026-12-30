import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "How will this term affect your cumulative GPA?",
  core: 25,
  hint: "Pick a letter or edit points directly. Scales vary by school. Check your registrar.",
  fields: [
    f("count", "Courses", 2, "", { integer: true, max: 6 }),
    ...Array.from({ length: 6 }, (_, i) => [
      f("letter" + i, "Course " + (i + 1) + " grade", i ? 3 : 4, "", {
        min: -1, visible: v => i < v.count,
        choices: [[-1, "Custom"], [4, "A+ / A"], [3.7, "A−"], [3.3, "B+"], [3, "B"], [2.7, "B−"], [2.3, "C+"], [2, "C"], [1.7, "C−"], [1.3, "D+"], [1, "D"], [0, "F"]]
      }),
      f("points" + i, "Course " + (i + 1) + " points", i ? 3 : 4, "", {
        max: 4,
        zero: true,
        visible: (v) => i < v.count,
      }),
      f("credits" + i, "Course " + (i + 1) + " credits", 3, "", {
        visible: (v) => i < v.count,
      }),
      f("level" + i, "Course " + (i + 1) + " level", 0, "", {
        zero: true,
        choices: [
          [0, "Regular"],
          [1, "Honors"],
          [2, "AP / IB"],
        ],
        visible: (v) => i < v.count,
      }),
    ]).flat(),
    f("prior", "Prior credits", 0, "", { zero: true }),
    f("gpa", "Prior GPA on same scale", 3, "", {
      zero: true,
      max: 6,
      visible: (v) => v.prior > 0,
    }),
    f("honors", "Honors bonus", 0.5, "", { zero: true, max: 2 }),
    f("ap", "AP / IB bonus", 1, "", { zero: true, max: 2 }),
    f("target", "Target cumulative GPA", 3.6, "", { zero: true, max: 6 }),
    f("next", "Next term credits", 12, ""),
  ],
  formula:
    "Multiply each course point value plus its bonus by credits. Add prior grade points and divide by all credits. Solve the same equation for the next term to reach the target.",
  limit:
    "Uses a 4.0 base. Bonuses apply to every selected course, even low grades. Check school rules for eligibility, repeats and credit exclusions. Set both bonuses to zero for unweighted results.",
  source: [
    "Notre Dame · GPA and credit hours",
    "https://registrar.nd.edu/exams-grading/grades/calculate-gpa/",
  ],
  calculate(v) {
    let credits = 0,
      base = 0,
      total = 0;
    for (let i = 0; i < v.count; i++) {
      const c = v["credits" + i],
        p = v["points" + i];
      credits += c;
      base += p * c;
      total += (p + [0, v.honors, v.ap][v["level" + i]]) * c;
    }
    const all = credits + v.prior,
      earned = total + (v.prior ? v.prior * v.gpa : 0),
      needed = Math.max(0, (v.target * (all + v.next) - earned) / v.next);
    return {
      headline: ["Cumulative GPA", earned / all, ""],
      rows: [
        ["Unweighted term GPA", base / credits, ""],
        ["Term GPA with bonuses", total / credits, ""],
        ["Total credits", all, ""],
        ["Next term GPA needed", needed, ""],
      ],
      action:
        needed > 4 + Math.max(v.honors, v.ap)
          ? "The target exceeds this scale even with the highest bonus in every course."
          : needed > 4
            ? "This would require weighted courses. Check which credits qualify."
            : "Compare the required average with your planned credits and school rules.",
    };
  },
} satisfies Calculator;
