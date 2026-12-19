import { field, type Calculator } from "./measurement.ts";
const sizes = [
  [48, 40],
  [120 / 2.54, 80 / 2.54],
  [120 / 2.54, 100 / 2.54],
  [116.5 / 2.54, 116.5 / 2.54],
];
const fit = (a: number, b: number) => Math.floor(a / b + 1e-10);
export default {
  prompt: "How many upright boxes fit within your height and weight limits?",
  core: 9,
  fields: [
    field("length", "Carton length", 16, "box"),
    field("face", "Carton width", 10, "box"),
    field("depth", "Carton height", 12, "box"),
    field("mass", "Packed carton weight", 25, "weight"),
    field("size", "Pallet footprint", 1, "", {
      choices: [
        [1, "US 48 × 40 in"],
        [2, "EUR 1200 × 800 mm"],
        [3, "UK 1200 × 1000 mm"],
        [4, "AU 1165 × 1165 mm"],
        [5, "Custom"],
      ],
    }),
    field("x", "Pallet length", 48, "box", { visible: (v) => v.size === 5 }),
    field("y", "Pallet width", 40, "box", { visible: (v) => v.size === 5 }),
    field("height", "Total height limit", 54, "box"),
    field("weight", "Gross weight limit", 1100, "weight"),
    field("base", "Empty pallet height", 6, "box"),
    field("tare", "Empty pallet weight", 50, "weight"),
  ],
  formula:
    "Divide usable height by carton height and net payload by packed weight, rounding both down. Compare straight and quarter-turn grids. Use the smaller of space and weight capacity. CBM measures the loaded bounding box in cubic metres.",
  limit:
    "Uniform upright grids without overhang. No mixed rotations, nesting, wrapping allowance or load distribution check. A partial layer may be unstable. Capacity does not establish safe stacking or certify a pallet.",
  source: ["HSE · pallet safety", "https://www.hse.gov.uk/pubns/pm15.pdf"],
  calculate(v) {
    const [x, y] = sizes[v.size - 1] ?? [v.x, v.y],
      a = fit(x, v.length) * fit(y, v.face),
      b = fit(x, v.face) * fit(y, v.length),
      per = Math.max(a, b);
    const layers = Math.max(0, fit(v.height - v.base, v.depth)),
      byWeight = Math.max(0, fit(v.weight - v.tare, v.mass)),
      boxes = Math.min(layers * per, byWeight),
      used = boxes ? Math.ceil(boxes / per) : 0,
      h = used * v.depth + v.base;
    return {
      headline: ["Cartons within limits", boxes, ""],
      rows: [
        ["Straight grid per layer", a, ""],
        ["Rotated grid per layer", b, ""],
        ["Layers by height", layers, ""],
        ["Cartons by weight", byWeight, ""],
        ["Layers used", used, ""],
        ["Top layer boxes", boxes ? boxes - (used - 1) * per : 0, ""],
        ["Gross weight", boxes * v.mass + v.tare, "weight"],
        ["Loaded height", h, "box"],
        ["Shipment CBM", boxes ? x * y * h * 0.0254 ** 3 : 0, "m³"],
      ],
      diagram: {
        label: "Pallet footprint · full grid cells only",
        width: x / 12,
        height: y / 12,
        stepX: (a >= b ? v.length : v.face) / 12,
        stepY: (a >= b ? v.face : v.length) / 12,
      },
      action: boxes
        ? (a >= b
            ? "Use the straight grid. "
            : "Rotate every carton a quarter turn. ") +
          (byWeight < per * layers
            ? "Weight limits the count."
            : "Space limits the count.") +
          " Verify pallet rating and load stability separately."
        : "No carton fits these constraints. Check footprint, empty pallet and gross limits.",
    };
  },
} satisfies Calculator;
