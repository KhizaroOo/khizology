import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How many completed responses does your survey need?",
  hint: "Count completed surveys, not invitations. Set the response rate under assumptions to plan outreach.",
  core: 5,
  fields: [
    f("mode", "Find", 1, "", {
      choices: [
        [1, "Required responses"],
        [2, "Margin of error"],
      ],
    }),
    f("error", "Margin in percentage points", 5, "", {
      max: 100,
      visible: (v) => v.mode === 1,
    }),
    f("sample", "Completed responses", 400, "", {
      integer: true,
      visible: (v) => v.mode === 2,
    }),
    f("confidence", "Confidence level", 95, "", {
      choices: [
        [90, "90%"],
        [95, "95%"],
        [99, "99%"],
      ],
    }),
    f("population", "Population (0 if unknown)", 0, "", {
      integer: true,
      zero: true,
      min: 0,
    }),
    f("p", "Expected share", 50, "%", { max: 99.999 }),
    f("response", "Expected response rate", 40, "%", { max: 100 }),
  ],
  formula:
    "Multiply the squared confidence factor by p times (1 − p). Divide by squared margin as a fraction. For known N, divide this size by 1 + (size − 1) / N before rounding up. Divide completions by response rate for invitations.",
  limit:
    "Normal approximation for one randomly sampled proportion without replacement. Small samples and rare responses need additional checks. This is not a per-variant A/B power calculation. More invitations cannot eliminate selection bias.",
  source: [
    "Penn State · sampling theory",
    "https://online.stat.psu.edu/stat506/Lesson02",
  ],
  calculate(v) {
    const z = v.confidence === 90 ? 1.645 : v.confidence === 95 ? 1.96 : 2.576,
      p = v.p / 100,
      a = z * z * p * (1 - p),
      N = v.population;
    const n =
      v.mode === 2
        ? v.sample
        : Math.ceil(
            a /
              ((v.error / 100) ** 2 * (N ? (N - 1) / N : 1) + (N ? a / N : 0)),
          );
    if (N && n > N) throw Error("Responses cannot exceed the population.");
    const e =
        N === 1 ? 0 : 100 * Math.sqrt((a / n) * (N ? (N - n) / (N - 1) : 1)),
      invite = Math.ceil((n * 100) / v.response);
    const rows: Row[] = [
      ["Completed responses", n, ""],
      ["Margin (± percentage points)", e, ""],
      ["Invitations at assumed rate", invite, ""],
      ["Confidence factor", z, ""],
    ];
    const [headline] = rows.splice(v.mode - 1, 1);
    return {
      headline,
      rows,
      action:
        N && invite > N
          ? "Invitations exceed the population. Improve participation or relax the precision target."
          : Math.min(n * p, n * (1 - p)) < 10
            ? "One expected count is below ten. Check exact methods before relying on the approximation."
            : "Plan around completed responses. Use 50% when unsure of the expected share.",
    };
  },
} satisfies Calculator;
