import {
  field as f,
  type Calculator,
  type Row,
  wholePacks,
} from "./measurement.ts";
export default {
  prompt: "How much sea freight space do your cartons need?",
  hint: "Measure each packed carton. Use metric for cm and kg or US customary for inches and pounds.",
  core: 27,
  fields: [
    f("count", "Carton types", 1, "", { integer: true, max: 5 }),
    f("container", "Container example", 33.2, "", {
      choices: [
        [33.2, "20 ft standard"],
        [67.7, "40 ft standard"],
        [76.3, "40 ft high cube"],
        [0, "Custom"],
      ],
      zero: true,
    }),
    ...Array.from({ length: 5 }, (_, i) =>
      ["Length", "Width", "Height", "Quantity", "Gross weight each"].map(
        (label, j) =>
          f(
            "c" + i + "x" + j,
            "Type " + (i + 1) + " · " + label,
            [24, 16, 12, 50, 20][j],
            j < 3 ? "box" : j === 3 ? "" : "weight",
            { integer: j === 3, visible: (v) => i < v.count },
          ),
      ),
    ).flat(),
    f("custom", "Custom capacity", 35, "m³", { visible: (v) => !v.container }),
    f("use", "Usable volume", 85, "%", { max: 100 }),
    f("basis", "Kilograms per revenue unit", 1000, ""),
  ],
  formula:
    "Sum packed length times width times height times carton count in metres. Compare cubic metres with total kilograms divided by the freight weight basis. Use the larger value as illustrative LCL revenue units.",
  limit:
    "Sea freight only. Container volumes and usable space are examples. No pallet layout, payload approval, door fit, parcel DIM or carrier minimums. Verify the equipment and tariff with your forwarder.",
  source: [
    "Hapag-Lloyd · container dimensions",
    "https://www.hapag-lloyd.com/en/services-information/cargo-fleet/container/20-standard.html",
  ],
  calculate(v) {
    let cbm = 0,
      kg = 0;
    const rows: Row[] = [];
    for (let i = 0; i < v.count; i++) {
      const [l, w, h, n, m] = [0, 1, 2, 3, 4].map((j) => v["c" + i + "x" + j]),
        volume = l * w * h * 0.0254 ** 3 * n;
      cbm += volume;
      kg += m * n * 0.45359237;
      rows.push(["Type " + (i + 1), volume, "m³"]);
    }
    const cap = ((v.container || v.custom) * v.use) / 100,
      bill = kg / v.basis;
    return {
      headline: ["Shipment volume", cbm, "m³"],
      rows: [
        ...rows,
        ["Cubic feet", cbm / 0.3048 ** 3, ""],
        ["Total kg", kg, ""],
        ["Usable capacity", cap, "m³"],
        ["Usable volume occupied", (100 * cbm) / cap, "%"],
        ["Containers by volume only", wholePacks(cbm / cap), ""],
        ["LCL revenue units", Math.max(cbm, bill), ""],
      ],
      split: {
        label: "First container by volume",
        parts: [
          ["Used", Math.min(cbm, cap), "m³"],
          ["Free", Math.max(0, cap - cbm), "m³"],
        ],
      },
      action:
        (bill > cbm ? "Weight sets" : "Volume sets") +
        " the example W/M charge. Check actual load dimensions and allowed payload before booking.",
    };
  },
} satisfies Calculator;
