import { field as f, type Calculator, type Detail } from "./measurement.ts";
type Pair = [bigint, bigint];
function gcd(a: bigint, b: bigint): bigint {
  return b ? gcd(b, a % b) : a < 0n ? -a : a;
}
function parse(s: string): Pair {
  const text = s.trim(),
    m = text.match(/^(-)?(?:(\d+)\s+)?(\d+)\/(\d+)$/),
    decimal = text.match(/^(-)?(\d*)(?:\.(\d+))?$/);
  if (text.length > 32) throw Error("Use at most 32 characters per number.");
  if (m) {
    const b = BigInt(m[4]);
    if (!b) throw Error("Denominators must be nonzero.");
    return [(BigInt(m[2] || 0) * b + BigInt(m[3])) * (m[1] ? -1n : 1n), b];
  }
  if (!decimal || !(decimal[2] || decimal[3]))
    throw Error("Use 3/4, 1 1/2 or a decimal such as 0.75.");
  return [
    BigInt(decimal[2] + (decimal[3] || "")) * (decimal[1] ? -1n : 1n),
    10n ** BigInt(decimal[3]?.length || 0),
  ];
}
const format = (a: bigint, b: bigint) =>
  b === 1n ? String(a) : a + "/" + String(b);
export default {
  prompt: "What is the simplest exact result?",
  hint: "Enter a fraction, mixed number or decimal. In tape mode use positive lengths and subtract for a difference.",
  core: 6,
  fields: [
    f("mode", "Operation", 1, "", {
      choices: [
        [1, "Add"],
        [2, "Subtract"],
        [3, "Multiply"],
        [4, "Divide"],
        [5, "Simplify or convert"],
      ],
    }),
    f("tape", "Output", 0, "", {
      zero: true,
      choices: [
        [0, "Fraction"],
        [8, "Nearest ⅛ inch"],
        [16, "Nearest 1/16 inch"],
        [32, "Nearest 1/32 inch"],
      ],
    }),
    ...[0, 1].flatMap((i) => [
      f("feet" + i, "Feet " + (i + 1), 0, "", {
        integer: true,
        zero: true,
        visible: (v) => !!v.tape && (!i || v.mode !== 5),
      }),
      f("value" + i, "Value " + (i + 1) + " (inches in tape mode)", 0, "", {
        literal: i ? "1/3" : "1/2",
        visible: (v) => !i || v.mode !== 5,
      }),
    ]),
  ],
  formula:
    "For addition and subtraction align denominators. Multiply numerators and denominators for products or invert the second fraction for division. Reduce by the greatest common divisor. Round tape marks only at the end.",
  limit:
    "Exact rational arithmetic with a rounded decimal preview. Tape mode adds twelve inches per foot. Half marks round away from zero.",
  source: [
    "OpenStax · fraction arithmetic",
    "https://openstax.org/books/prealgebra/pages/4-2-multiply-and-divide-fractions",
  ],
  calculate(v, t = {}) {
    if (v.tape && [3, 4].includes(v.mode))
      throw Error(
        "Use addition, subtraction or conversion for tape measurements.",
      );
    let [a, b] = parse(t.value0 ?? "1/2"),
      [c, d] = v.mode === 5 ? ([0n, 1n] as Pair) : parse(t.value1 ?? "1/3");
    if (v.tape) {
      if (a < 0n || c < 0n)
        throw Error(
          "Enter positive lengths and subtract to find the difference.",
        );
      a += 12n * BigInt(v.feet0) * b;
      if (v.mode !== 5) c += 12n * BigInt(v.feet1) * d;
    }
    let n = a,
      m = b;
    const details: Detail[] = [];
    if (v.mode <= 2) {
      m = (b * d) / gcd(b, d);
      const x = a * (m / b),
        y = c * (m / d);
      n = x + (v.mode === 1 ? y : -y);
      details.push([
        "Common denominator",
        format(x, m) + (v.mode === 1 ? " + " : " − ") + format(y, m),
      ]);
    }
    if (v.mode === 3) {
      n = a * c;
      m = b * d;
    }
    if (v.mode === 4) {
      if (!c) throw Error("Cannot divide by zero.");
      n = a * d;
      m = b * c;
      if (m < 0n) {
        n = -n;
        m = -m;
      }
    }
    const g = gcd(n, m);
    details.push(
      ["Before reduction", format(n, m)],
      ["Divide both by", String(g)],
    );
    n /= g;
    m /= g;
    details.unshift(["Exact fraction", format(n, m)]);
    const abs = n < 0n ? -n : n,
      sign = n < 0n ? "−" : "";
    if (abs > m && abs % m)
      details.push([
        "Mixed number",
        sign + String(abs / m) + " " + format(abs % m, m),
      ]);
    if (v.tape) {
      const step = BigInt(v.tape),
        ticks = (2n * abs * step + m) / (2n * m),
        rem = ticks % step,
        h = gcd(rem, step);
      details.unshift([
        "Rounded tape mark",
        (ticks ? sign : "") +
          String(ticks / step / 12n) +
          " ft " +
          String((ticks / step) % 12n) +
          (rem ? " " + format(rem / h, step / h) : "") +
          " in",
      ]);
    }
    return {
      headline: [
        v.tape ? "Total inches" : "Decimal approximation",
        Number(n) / Number(m),
        "",
      ],
      rows: [],
      details,
      action:
        "Use the reduced fraction for further arithmetic. The decimal display is rounded.",
    };
  },
} satisfies Calculator;
