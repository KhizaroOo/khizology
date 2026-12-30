import { field as f, type Calculator } from "./measurement.ts";
export default {
  prompt: "How is this integer represented in other bases?",
  hint: "Enter digits without a prefix. Spaces and underscores can separate groups. Signed non-decimal input represents a bit pattern.",
  core: 3,
  fields: [
    f("digits", "Integer", 0, "", { literal: "255" }),
    f("radix", "Input base", 10, "", {
      choices: [
        [2, "Binary"],
        [8, "Octal"],
        [10, "Decimal"],
        [16, "Hexadecimal"],
      ],
    }),
    f("bits", "Interpretation", 0, "", {
      zero: true,
      choices: [
        [0, "Unsigned · variable width"],
        [8, "Signed · 8 bits"],
        [16, "Signed · 16 bits"],
        [32, "Signed · 32 bits"],
        [64, "Signed · 64 bits"],
      ],
    }),
  ],
  formula:
    "Read each digit using positional weights. A negative signed integer uses its value plus two raised to the selected bit width. A set sign bit subtracts that same power for signed decimal.",
  limit:
    "Integers only, up to 128 input characters. Signed decimal must fit its width. Non-decimal patterns are zero padded on the left. Byte order shown is most significant first. Shared summaries omit the representations.",
  references: [["Emory University · two’s complement","https://math.oxford.emory.edu/site/cs170/twosComplement/"]],
  source: [
    "Oracle · integer representation",
    "https://docs.oracle.com/en/java/javase/24/docs/api/java.base/java/math/BigInteger.html",
  ],
  calculate(v, t = {}) {
    const text = (t.digits ?? "255").trim().replace(/[ _]/g, "");
    if (
      text.length > 128 ||
      !(/^[0-9a-f]+$/i.test(text) || (v.radix === 10 && /^-\d+$/.test(text)))
    )
      throw Error("Enter an integer using digits for the selected base.");
    const negative = text.startsWith("-");
    let n = 0n;
    for (const ch of text.replace(/^-/, "").toLowerCase()) {
      const d = parseInt(ch, 16);
      if (d >= v.radix) throw Error("A digit is outside the input base.");
      n = n * BigInt(v.radix) + BigInt(d);
    }
    if (negative) n = -n;
    const signed = !!v.bits,
      mod = 1n << BigInt(v.bits);
    if (!signed && negative)
      throw Error("Choose a signed width for negative values.");
    if (signed && (v.radix === 10 ? n < -mod / 2n || n >= mod / 2n : n >= mod))
      throw Error("Value does not fit. Choose a wider representation.");
    const u = n < 0 ? n + mod : n,
      decimal = signed && u >= mod / 2n ? u - mod : u,
      bin = u.toString(2).padStart(v.bits, "0"),
      hex = u
        .toString(16)
        .toUpperCase()
        .padStart(Math.ceil(bin.length / 8) * 2, "0");
    return {
      primaryDetail: v.radix === 10 ? "Hexadecimal" : "Decimal",
      headline: ["Bit width", bin.length, ""],
      rows: [["Bytes required", Math.ceil(bin.length / 8), ""]],
      details: [
        ["Decimal", String(decimal)],
        [
          "Hexadecimal",
          u
            .toString(16)
            .toUpperCase()
            .padStart(v.bits / 4, "0"),
        ],
        ["Binary", bin.replace(/\B(?=(?:.{4})+$)/g, " ")],
        ["Octal", u.toString(8)],
        ["Bytes (hex)", hex.match(/../g)!.join(" ")],
      ],
      localDetails: true,
      action: signed
        ? "Compare the sign bit with the signed decimal result. Increase the width if you need a larger positive range."
        : "Use the byte view for storage size. Choose a signed width to interpret a sign bit.",
    };
  },
} satisfies Calculator;
