import { field as f, type Calculator, type Detail } from "./measurement.ts";
function ip(s: string) {
  const octets = s.trim().split(".");
  if (
    octets.length !== 4 ||
    octets.some((t) => !/^(0|[1-9]\d{0,2})$/.test(t) || +t > 255)
  )
    throw Error("Use four decimal octets from 0 to 255 without leading zeros.");
  return octets.reduce((n, t) => n * 256 + Number(t), 0);
}
function dotted(n: number) {
  return [24, 16, 8, 0].map((b) => (n >>> b) & 255).join(".");
}
function scope(n: number) {
  const a = n >>> 24,
    b = (n >>> 16) & 255;
  if (a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168))
    return "Private (RFC 1918)";
  if (a === 100 && b >= 64 && b < 128) return "Shared carrier space";
  if (a === 127) return "Loopback";
  if (a === 169 && b === 254) return "Link-local";
  if (a === 0 || a >= 224) return "Special or multicast";
  if ([0xc00002, 0xc63364, 0xcb0071].includes(n >>> 8)) return "Documentation";
  return "Other · check IANA before allocation";
}
export default {
  prompt: "Which IPv4 addresses belong to this CIDR block?",
  hint: "Enter a numeric IPv4 address and prefix separately. All checks are local arithmetic. Shared summaries omit addresses.",
  core: 3,
  fields: [
    f("address", "IPv4 address", 0, "", { literal: "192.0.2.10" }),
    f("prefix", "CIDR prefix length", 24, "", {
      integer: true,
      zero: true,
      max: 32,
    }),
    f("check", "Address to check (optional)", 0, "", {
      literal: "192.0.2.200",
    }),
    f("split", "Allocation", 0, "", {
      zero: true,
      choices: [
        [0, "No subdivision"],
        [1, "Equal subnets"],
        [2, "Host requirements"],
      ],
    }),
    f("count", "Number of subnets (power of two)", 4, "", {
      integer: true,
      max: 64,
      visible: (v) => v.split === 1,
    }),
    f("hosts", "Host counts, separated by commas", 0, "", {
      literal: "50, 25, 10",
      visible: (v) => v.split === 2,
    }),
  ],
  formula:
    "A prefix of N leaves 32 minus N host bits. Round the address down to a block boundary. Allocate variable subnets largest first, reserving two addresses per ordinary subnet.",
  limit:
    "IPv4 only. Host counts assume unicast, with two endpoints on a /31 point-to-point link and one address on a /32 route. Scope labels describe the entered address only. No reachability or routing check.",
  source: ["IETF · CIDR", "https://www.rfc-editor.org/rfc/rfc4632"],
  references: [
    ["IETF · /31 links", "https://www.rfc-editor.org/rfc/rfc3021"],
    [
      "IANA · special addresses",
      "https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml",
    ],
  ],
  calculate(v, t = {}) {
    const n = ip(t.address ?? "192.0.2.10"),
      size = 2 ** (32 - v.prefix),
      first = Math.floor(n / size) * size,
      last = first + size - 1,
      mask = 2 ** 32 - size,
      skip = size > 2 ? 1 : 0;
    const details: Detail[] = [
      ["Network", dotted(first) + "/" + v.prefix],
      ["Mask", dotted(mask)],
      ["Wildcard", dotted(size - 1)],
      [
        "Binary mask",
        mask.toString(2).padStart(32, "0").match(/.{8}/g)!.join("."),
      ],
      ["Host range", dotted(first + skip) + " – " + dotted(last - skip)],
      ["Broadcast", skip ? dotted(last) : "Not applicable"],
      ["Address type", scope(n)],
    ];
    const check = t.check ?? "192.0.2.200";
    if (check.trim()) {
      const other = ip(check);
      details.push([
        "Address in block",
        other >= first && other <= last ? "Yes" : "No",
      ]);
    }
    let cursor = first;
    if (v.split) {
      let sizes: number[] = [];
      if (v.split === 1) {
        if (!Number.isInteger(Math.log2(v.count)) || v.count > size)
          throw Error("Use a power of two no larger than the address count.");
        sizes = Array(v.count).fill(size / v.count);
      } else {
        const parts = (t.hosts ?? "50, 25, 10").split(",").map((x) => x.trim());
        if (
          parts.length > 16 ||
          parts.some((x) => !/^\d{1,10}$/.test(x) || Number(x) < 1)
        )
          throw Error("Enter up to 16 positive whole host counts.");
        sizes = parts
          .map((x) => 2 ** Math.ceil(Math.log2(+x + 2)))
          .sort((a, b) => b - a);
      }
      for (const [i, k] of sizes.entries()) {
        if (cursor + k > last + 1)
          throw Error(
            "These subnets do not fit. Reduce the requested host counts.",
          );
        details.push([
          "Subnet " + (i + 1),
          dotted(cursor) +
            "/" +
            (32 - Math.log2(k)) +
            " · " +
            (k > 2 ? k - 2 : k) +
            " hosts",
        ]);
        cursor += k;
      }
    }
    return {
      headline: ["Usable addresses", size - 2 * skip, ""],
      rows: [
        ["Block size", size, ""],
        ["Unallocated addresses", last + 1 - cursor, ""],
      ],
      details,
      localDetails: true,
      action:
        "Check the address type and reserved endpoints before assigning hosts. Membership includes every address in the block.",
    };
  },
} satisfies Calculator;
