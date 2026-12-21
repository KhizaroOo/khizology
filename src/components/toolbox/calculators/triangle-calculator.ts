import {
  field as f,
  type Calculator,
  type Row,
  type Plot,
} from "./measurement.ts";
const rad = Math.PI / 180;
const angle = (x: number, y: number, z: number) =>
  (2 *
    Math.atan2(
      Math.sqrt((x - y + z) * (x + y - z)),
      Math.sqrt((x + y + z) * (-x + y + z)),
    )) /
  rad;
export default {
  prompt: "Which triangle fits your three measurements?",
  hint: "Each side is opposite its matching angle. Use one length unit throughout. Area uses that unit squared.",
  core: 6,
  fields: [
    f("mode", "Known measurements", 1, "", {
      choices: [
        [1, "SSS · three sides"],
        [2, "SAS · a, b, C"],
        [3, "ASA · A, c, B"],
        [4, "AAS · A, B, a"],
        [5, "SSA · a, b, A"],
        [6, "Right · legs a and b"],
      ],
    }),
    f("a", "Side a", 3, "", { visible: (v) => v.mode !== 3 }),
    f("b", "Side b", 4, "", { visible: (v) => ![3, 4].includes(v.mode) }),
    f("c", "Side c", 5, "", { visible: (v) => [1, 3].includes(v.mode) }),
    f("A", "Angle A (degrees)", 30, "", {
      visible: (v) => [3, 4, 5].includes(v.mode),
    }),
    f("B", "Angle B (degrees)", 60, "", {
      visible: (v) => [3, 4].includes(v.mode),
    }),
    f("C", "Angle C (degrees)", 90, "", { visible: (v) => v.mode === 2 }),
  ],
  formula:
    "Use the cosine rule for sides around an included angle and the sine rule for opposite pairs. Test both possible angles in SSA. Area is half the product of two sides and the sine of the included angle.",
  limit:
    "Flat Euclidean geometry. Inputs close to a straight line can be numerically unstable. Check unrounded dimensions before cutting. This does not certify a roof, stair or structural design.",
  source: [
    "OpenStax · non-right triangles",
    "https://openstax.org/books/algebra-and-trigonometry/pages/10-key-concepts",
  ],
  calculate(v) {
    let { a, b, c, A, B, C } = v;
    const sin = (d: number) => Math.sin(d * rad);
    const shapes: {
      a: number;
      b: number;
      c: number;
      A: number;
      B: number;
      C: number;
    }[] = [];
    if (v.mode === 5) {
      if (A >= 180) throw Error("Angle A must be less than 180 degrees.");
      const ratio = (b * sin(A)) / a;
      if (ratio <= 1 + 1e-14) {
        // A tangent has one solution. Clamp floating-point noise at sin(B) = 1.
        const acute = ratio >= 1 - 1e-14 ? 90 : Math.asin(ratio) / rad;
        for (const beta of new Set([acute, 180 - acute])) {
          const gamma = 180 - A - beta;
          if (gamma > 1e-10)
            shapes.push({
              a,
              b,
              c: (a * sin(gamma)) / sin(A),
              A,
              B: beta,
              C: gamma,
            });
        }
      }
    } else {
      if (v.mode === 3 || v.mode === 4) {
        C = 180 - A - B;
        if (C <= 0)
          throw Error("Angles A and B must total less than 180 degrees.");
        const k = v.mode === 3 ? c / sin(C) : a / sin(A);
        a = k * sin(A);
        b = k * sin(B);
        c = k * sin(C);
      } else {
        if (v.mode !== 1) {
          C = v.mode === 6 ? 90 : C;
          if (C >= 180)
            throw Error("The included angle must be less than 180 degrees.");
          c = Math.hypot(a - b, 2 * Math.sqrt(a * b) * sin(C / 2));
        }
        if (!(a + b > c && a + c > b && b + c > a))
          throw Error(
            "Each pair of sides must add to more than the remaining side.",
          );
        A = angle(a, b, c);
        B = angle(b, c, a);
        C = 180 - A - B;
      }
      shapes.push({ a, b, c, A, B, C });
    }
    if (!shapes.length) throw Error("No triangle fits these measurements.");
    const rows: Row[] = [],
      plots: Plot[] = [];
    for (const [i, s] of shapes.entries()) {
      const prefix = shapes.length === 1 ? "" : "Solution " + (i + 1) + " · ",
        x = s.b * Math.cos(s.A * rad),
        y = s.b * sin(s.A);
      if (!(y > 0 && s.C > 0)) throw Error("Use a non-degenerate triangle.");
      rows.push(
        [prefix + "Area", (s.c * y) / 2, ""],
        [prefix + "Perimeter", s.a + s.b + s.c, ""],
        [prefix + "Side a", s.a, ""],
        [prefix + "Side b", s.b, ""],
        [prefix + "Side c", s.c, ""],
        [prefix + "A (°)", s.A, ""],
        [prefix + "B (°)", s.B, ""],
        [prefix + "C (°)", s.C, ""],
      );
      const l = Math.min(0, x),
        w = Math.max(s.c, x) - l,
        scale = Math.min(260 / w, 115 / y),
        left = 150 - (w / 2 + l) * scale;
      plots.push({
        label: prefix + "Side c along the base, A at left",
        points: [
          [left, 135],
          [left + s.c * scale, 135],
          [left + x * scale, 135 - y * scale],
          [left, 135],
        ],
      });
    }
    return {
      headline: rows.shift()!,
      rows,
      plots,
      action:
        shapes.length === 2
          ? "Both solutions satisfy the measurements. Check another angle or side before choosing."
          : "Check the solved angles and match the base to your drawing.",
    };
  },
} satisfies Calculator;
