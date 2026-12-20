import { field as f, type Calculator } from "./measurement.ts";
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}
const ratios = [
  1,
  4 / 5,
  9 / 16,
  1.91,
  2 / 3,
  4 / 3,
  16 / 9,
  64 / 27,
  1 / Math.SQRT2,
];
const names = [
  "1:1",
  "4:5",
  "9:16",
  "1.91:1",
  "2:3",
  "4:3",
  "16:9",
  "64:27 (ultrawide)",
  "A series portrait",
];
export default {
  prompt: "What size preserves your image proportions?",
  hint: "Enter the original pixel dimensions and one target side. Choose a different ratio to estimate crop loss.",
  core: 5,
  fields: [
    f("w", "Source width (px)", 1920, "", { integer: true }),
    f("h", "Source height (px)", 1080, "", { integer: true }),
    f("ratio", "Target ratio", 0, "", {
      zero: true,
      choices: [
        [0, "Keep original"],
        ...names.map((n, i) => [i + 1, n] as const),
      ],
    }),
    f("mode", "Known side", 1, "", {
      choices: [
        [1, "Width"],
        [2, "Height"],
      ],
    }),
    f("side", "Target pixels on known side", 1280, "", { integer: true }),
  ],
  formula:
    "Divide both source dimensions by their greatest common divisor. Multiply the target height by the chosen ratio or divide the target width by it. Round the missing side to the nearest pixel.",
  limit:
    "Square pixels only. Crop estimates assume a centered crop before resizing. Some displays sold as 21:9 have different exact ratios. No image is uploaded or resized here.",
  source: [
    "MDN · aspect ratio",
    "https://developer.mozilla.org/en-US/docs/Glossary/Aspect_ratio",
  ],
  calculate(v) {
    const g = gcd(v.w, v.h),
      orig = v.w / v.h,
      r = v.ratio ? ratios[v.ratio - 1] : orig,
      w = v.mode === 1 ? v.side : Math.round(v.side * r),
      h = v.mode === 2 ? v.side : Math.round(v.side / r),
      keep = Math.min(orig / r, r / orig) * 100;
    if (!w || !h)
      throw Error(
        "Increase the target size to get at least one pixel per side.",
      );
    const named = ratios.findIndex((x) => Math.abs(x - orig) < 1e-10);
    return {
      headline: [
        v.mode === 1 ? "Target height (px)" : "Target width (px)",
        v.mode === 1 ? h : w,
        "",
      ],
      rows: [
        ["Source " + v.w / g + ":" + v.h / g + " · width / height", orig, "×"],
        ["Output pixels", w * h, ""],
        ["Output width / height", w / h, "×"],
      ],
      split: {
        label: "Source area for target ratio",
        parts: [
          ["Kept", keep, "%"],
          ["Cropped", 100 - keep, "%"],
        ],
      },
      action:
        "Source " +
        v.w / g +
        ":" +
        v.h / g +
        (named >= 0 ? " (" + names[named] + ")" : "") +
        ". Export " +
        w +
        " × " +
        h +
        " px. " +
        (keep < 99.999
          ? "Crop or pad before resizing to avoid stretching."
          : "Keep proportions locked when resizing."),
    };
  },
} satisfies Calculator;
