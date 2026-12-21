import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  hint: "Choose the shape first. For tanks, measure the depth vertically from the bottom.",
  prompt: "How much will this solid or tank hold?",
  core: 6,
  fields: [
    f("shape", "Shape", 1, "", {
      choices: [
        [1, "Box"],
        [2, "Cube"],
        [3, "Vertical cylinder"],
        [4, "Horizontal cylinder"],
        [5, "Cone"],
        [6, "Sphere"],
      ],
    }),
    f("side", "Length or cube side", 4, "length", {
      visible: (v) => [1, 2, 4].includes(v.shape),
    }),
    f("width", "Width", 3, "length", { visible: (v) => v.shape === 1 }),
    f("d", "Diameter", 2, "length", { visible: (v) => v.shape >= 3 }),
    f("height", "Height", 2, "length", {
      visible: (v) => [1, 3, 5].includes(v.shape),
    }),
    f("fill", "Liquid depth from bottom", 1, "length", {
      zero: true,
      visible: (v) => [3, 4].includes(v.shape),
    }),
  ],
  formula:
    "Multiply box sides. Cylinder volume is πr² times length, a cone holds one third and a sphere holds 4πr³/3. Horizontal fill uses circular segment area times length.",
  limit:
    "Use internal dimensions. Assumes flat tank ends and a level axis. One imperial gallon is 4.54609 litres.",
  source: [
    "MathWorld circular segment",
    "https://mathworld.wolfram.com/CircularSegment.html",
  ],
  calculate({ shape: s, side: l, width: w, d, height: h, fill: z }) {
    const r = d / 2,
      a = Math.PI * r * r,
      full = [l * w * h, l ** 3, a * h, a * l, (a * h) / 3, (4 * a * r) / 3][
        s - 1
      ],
      tank = s === 3 || s === 4;
    if (tank && z > (s === 3 ? h : d))
      throw Error("Depth cannot exceed the tank height or diameter.");
    const angle = 2 * Math.acos(Math.max(-1, Math.min(1, 1 - z / r)));
    const x =
        s === 3
          ? a * z
          : s === 4
            ? (l * r * r * (angle - Math.sin(angle))) / 2
            : full,
      L = x * 28.316846592;
    const rows: Row[] = [
      ["Cubic metres", L / 1000, "m³"],
      ["Cubic feet", x, ""],
      ["US gallons", L / 3.785411784, ""],
      ["Imperial gallons", L / 4.54609, ""],
    ];
    if (tank)
      rows.unshift(
        ["Full capacity", full * 28.316846592, "L"],
        ["Capacity used", (100 * x) / full, "%"],
        ["Room remaining", (full - x) * 28.316846592, "L"],
      );
    return {
      headline: [tank ? "Liquid volume" : "Volume", L, "L"],
      rows,
      diagram: {
        width: s === 1 || s === 2 ? l : d,
        height: s === 1 ? w : s === 2 ? l : d,
        ellipse: s >= 3,
        label: s === 4 ? "Tank end profile" : "Footprint or circular section",
      },
      action: tank
        ? "Check the remaining capacity before adding liquid. Half the depth means half the volume for a level cylinder."
        : "Use the gallon convention shown on your container.",
    };
  },
} satisfies Calculator;
