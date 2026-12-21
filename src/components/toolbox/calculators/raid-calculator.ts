import { field as f, type Calculator, type Row } from "./measurement.ts";
export default {
  prompt: "How much usable storage remains after redundancy?",
  hint: "Enter active drives only. Use the smallest drive size for the first group. All drives are limited to the smallest capacity.",
  core: 3,
  fields: [
    f("level", "RAID level", 5, "", {
      zero: true,
      choices: [0, 1, 5, 6, 10, 50, 60].map((x) => [x, "RAID " + x] as const),
    }),
    f("count", "Total active drives", 4, "", { integer: true, max: 4096 }),
    f("size", "Smallest drive (TB)", 4, ""),
    f("groups", "Equal parity groups", 2, "", {
      integer: true,
      min: 2,
      visible: (v) => v.level >= 50,
    }),
    f("larger", "Number of larger drives", 0, "", {
      zero: true,
      integer: true,
    }),
    f("extra", "Size of larger drive (TB)", 8, "", {
      visible: (v) => v.larger > 0,
    }),
    f("speed", "Sustained rebuild rate (MB/s)", 100, "", {
      visible: (v) => v.level !== 0,
    }),
  ],
  formula:
    "Use the smallest drive size for every member. Subtract mirror or parity capacity per group. One decimal TB is 10¹² bytes, one TiB is 2⁴⁰ bytes. Rebuild time divides one member size by sustained throughput.",
  limit:
    "Conventional equal groups with two-way mirrors for RAID 10 and one full mirror set for RAID 1. Excludes spares, controller limits, formatting, SHR and RAID-Z. Actual rebuilds can be slower. RAID is not a backup.",
  references: [["NIST · binary prefixes","https://pml.nist.gov/cuu/Units/binary.html"]],
  source: [
    "IBM · RAID levels and spans",
    "https://public.dhe.ibm.com/systems/support/system_x_pdf/00d2418.pdf#page=63",
  ],
  calculate(v) {
    const n = v.count,
      l = v.level,
      g = l === 10 ? n / 2 : l >= 50 ? v.groups : 1,
      parity = l === 0 ? 0 : l === 1 ? n - 1 : l === 6 || l === 60 ? 2 : 1;
    if (
      n < 2 ||
      g % 1 ||
      n % g ||
      (n / g < parity + 2 && ![1, 10].includes(l)) ||
      (l === 10 && n < 4)
    )
      throw Error(
        "Use at least two drives, four for RAID 10, and equal groups with at least two data drives for parity arrays.",
      );
    if (v.larger >= n || (v.larger && v.extra < v.size))
      throw Error(
        "Keep at least one smallest drive and check the larger size.",
      );
    const unused = v.larger ? (v.extra - v.size) * v.larger : 0,
      used = (n - g * parity) * v.size;
    return {
      headline: ["Usable TB", used, ""],
      rows: [
        ["Usable TiB", (used * 1e12) / 2 ** 40, ""],
        ["Installed TB", n * v.size + unused, ""],
        ["Guaranteed drive failures tolerated", parity, ""],
        ["Best placement only", parity * g, ""],
        ...(l
          ? [
              [
                "One drive rebuild",
                (v.size * 1e6) / v.speed / 3600,
                "hours",
              ] as Row,
            ]
          : []),
      ],
      split: {
        label: "Installed TB",
        parts: [
          ["Usable", used, ""],
          ["Redundancy", g * parity * v.size, ""],
          ["Unused", unused, ""],
        ],
      },
      action: !l
        ? "Losing one member loses the stripe. Maintain a separate backup."
        : g > 1
          ? "The higher tolerance requires failures spread across groups. Exceeding the limit in one group can lose the array."
          : "Confirm the controller layout and test a separate backup before relying on this capacity.",
    };
  },
} satisfies Calculator;
