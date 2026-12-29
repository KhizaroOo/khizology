import {
  field as f,
  type Calculator,
  type Row,
  type Unit,
} from "./measurement.ts";
const signed = { min: -1e9 };
export default {
  hint: "Enter two points, or choose rise and run, percent grade, degrees or a one-in-N ratio.",
  prompt: "What is the slope as a percent, angle and ratio?",
  core: 13,
  fields: [
    f("mode", "Known values", 1, "", {
      choices: [
        [1, "Two coordinates"],
        [2, "Rise and run"],
        [3, "Percent grade"],
        [4, "Angle in degrees"],
        [5, "One in N uphill"],
      ],
    }),
    ...["x1", "y1", "x2", "y2"].map((k, i) =>
      f(k, k, [0, 0, 4, 3][i], "", { ...signed, visible: (v) => v.mode === 1 }),
    ),
    f("grade", "Grade", 10, "%", { ...signed, visible: (v) => v.mode === 3 }),
    f("angle", "Degrees from horizontal", 45, "", {
      min: -89.999,
      max: 89.999,
      visible: (v) => v.mode === 4,
    }),
    f("ratio", "N, the run per unit rise", 12, "", {
      visible: (v) => v.mode === 5,
    }),
    f("known", "Known distance", 1, "", {
      choices: [
        [1, "Horizontal run"],
        [2, "Vertical rise or drop"],
        [3, "Slope length"],
      ],
      visible: (v) => v.mode > 2,
    }),
    f("run", "Horizontal run", 10, "length", {
      visible: (v) => v.mode === 2 || (v.mode > 2 && v.known === 1),
    }),
    f("drop", "Vertical rise or drop", 1, "length", {
      visible: (v) => v.mode > 2 && v.known === 2,
    }),
    f("incline", "Slope length", 10, "length", {
      visible: (v) => v.mode > 2 && v.known === 3,
    }),
    f("rise", "Vertical change", 1, "length", {
      ...signed,
      visible: (v) => v.mode === 2,
    }),
  ],
  formula:
    "Slope is rise divided by horizontal run. Multiply by 100 for percent grade. The inverse tangent gives the signed angle. A known rise divided by the slope gives the run, and a known slope length divided by √(1 + slope²) gives the run.",
  limit:
    "Use consistent coordinate units. Site results describe geometry only and do not certify ramp or drainage compliance.",
  source: [
    "OpenStax linear functions",
    "https://openstax.org/books/college-algebra-2e/pages/4-1-linear-functions",
  ],
  calculate(v) {
    const p = v.mode === 1;
    // Slope from a stated grade, angle or ratio; the known distance then sets the size.
    const stated = [
      v.grade / 100,
      Math.tan((v.angle * Math.PI) / 180),
      1 / v.ratio,
    ][v.mode - 3];
    if (v.mode > 2 && v.known === 2 && !stated)
      throw Error("A level line has no rise. Choose the horizontal run instead.");
    const x = p
        ? v.x2 - v.x1
        : v.mode === 2 || v.known === 1
          ? v.run
          : v.known === 2
            ? v.drop / Math.abs(stated)
            : v.incline / Math.hypot(1, stated),
      y = p ? v.y2 - v.y1 : v.mode === 2 ? v.rise : stated * x,
      unit: Unit = p ? "" : "length";
    if (!x && !y) throw Error("Use two different points.");
    const rows: Row[] = [
      [p ? "Straight distance" : "Slope length", Math.hypot(x, y), unit],
      ["Rise", y, unit],
      ["Run", x, unit],
    ];
    if (!x)
      return {
        headline: ["Vertical angle", 90, ""],
        rows,
        action: "The line is vertical. Slope and percent grade are undefined.",
      };
    const m = y / x;
    // Fit the segment in the shared 300 × 150 plot with equal axis scales.
    const scale = Math.min(135 / Math.abs(x), 65 / Math.abs(y));
    const dx = Math.abs(x) * scale;
    const dy = Math.sign(x) * y * scale;
    rows.push(
      ["Grade", 100 * m, "%"],
      ["Angle in degrees", (Math.atan(m) * 180) / Math.PI, ""],
    );
    if (y) rows.push(["One in (absolute)", 1 / Math.abs(m), ""]);
    const short = (n: number) => String(Number(n.toPrecision(4)));
    const steep = Math.abs(m);
    if (p) rows.push(["Intercept b in y = mx + b", v.y1 - m * v.x1, ""]);
    return {
      headline: ["Slope m", m, ""],
      rows,
      details: y
        ? [
            [
              "Ratio, rise to run",
              steep > 1 ? short(steep) + ":1" : "1:" + short(1 / steep),
            ],
            [
              y < 0 ? "Fall per metre or foot" : "Rise per metre or foot",
              short(steep * 1000) + " mm per m, " + short(steep * 12) + " in per ft",
            ],
          ]
        : [["Ratio, rise to run", "Level"]],
      plots: [
        {
          label: "Rise over run",
          points: [
            [150 - dx, 75 + dy],
            [150 + dx, 75 - dy],
          ],
          shade: [
            [150 - dx, 75 + dy],
            [150 + dx, 75 + dy],
            [150 + dx, 75 - dy],
          ],
        },
      ],
      action:
        "Use the horizontal run for grade and the straight distance for the inclined length.",
    };
  },
} satisfies Calculator;
