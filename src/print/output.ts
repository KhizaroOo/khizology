import { majorWeight, draw, colors, pattern, svg } from "./draw.ts";
import { dimensions, units, type Config } from "./model.ts";

const fmt = (v: number) => Number(v.toFixed(4));
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => fmt(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
const stream = (body: string, attrs = "") =>
  "<< " +
  attrs +
  " /Length " +
  body.length +
  " >>\nstream\n" +
  body +
  "\nendstream";
// ASCII-only PDF syntax keeps byte offsets independent of browser encoding.
export async function pdf(pages: Config[]) {
  if (!pages.length || pages.length > 60) throw Error("Choose 1 to 60 pages.");
  const objects = [
    "",
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  const refs: string[] = [];
  let count = 0;
  for (const [index, c] of pages.entries()) {
    const { w, h, marks } = draw(c, index + 1),
      { ink, paper } = colors(c);
    if ((count += marks.length) > 100000)
      throw Error("Split this dense pack into smaller PDFs.");
    const scale = 1 / units.pt;
    const commands = [
      scale + " 0 0 -" + scale + " 0 " + h * scale + " cm",
      rgb(paper) + " rg 0 0 " + w + " " + h + " re f",
      rgb(ink) + " RG " + rgb(ink) + " rg " + c.weight + " w 1 J",
    ];
    for (const m of marks) {
      if ("points" in m) {
        commands.push(
          (m.dash === "major" ? majorWeight(c) : c.weight) +
            " w [" +
            pattern(m.dash) +
            "] 0 d " +
            m.points
              .map(([a, b], i) => fmt(a) + " " + fmt(b) + (i ? " l" : " m"))
              .join(" ") +
            " S",
        );
      } else if ("r" in m) {
        const { x, y, r } = m,
          k = r * 0.55228475;
        commands.push(
          "[] 0 d " +
            [
              x + r,
              y,
              "m",
              x + r,
              y + k,
              x + k,
              y + r,
              x,
              y + r,
              "c",
              x - k,
              y + r,
              x - r,
              y + k,
              x - r,
              y,
              "c",
              x - r,
              y - k,
              x - k,
              y - r,
              x,
              y - r,
              "c",
              x + k,
              y - r,
              x + r,
              y - k,
              x + r,
              y,
              "c",
              m.fill ? "f" : "S",
            ]
              .map((v) => (typeof v === "number" ? fmt(v) : v))
              .join(" "),
        );
      } else if (/^[ -~]+$/.test(m.text)) {
        commands.push(
          (m.bold ? "BT /B " : "BT /F ") +
            m.size +
            " Tf 1 0 0 -1 " +
            m.x +
            " " +
            m.y +
            " Tm (" +
            m.text.replace(/[()\\]/g, "\\$&") +
            ") Tj ET",
        );
      } else {
        // Browser-shaped glyph mask for text outside the standard PDF font.
        const canvas = document.createElement("canvas"),
          s = 12;
        canvas.width = Math.ceil(m.size * (m.text.length + 1) * s);
        canvas.height = Math.ceil(m.size * 2 * s);
        const ctx = canvas.getContext("2d")!;
        ctx.font = m.size * s + "px Arial,sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(m.text, 0, m.size * s);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let hex = "";
        for (let y = 0; y < canvas.height; y++)
          for (let x = 0; x < canvas.width; x += 8) {
            let byte = 0;
            for (let j = 0; j < 8 && x + j < canvas.width; j++)
              if (data[(y * canvas.width + x + j) * 4 + 3] > 96)
                byte |= 128 >> j;
            hex += byte.toString(16).padStart(2, "0");
          }
        commands.push(
          "q " +
            canvas.width / s +
            " 0 0 -" +
            canvas.height / s +
            " " +
            m.x +
            " " +
            (m.y - m.size + canvas.height / s) +
            " cm BI /W " +
            canvas.width +
            " /H " +
            canvas.height +
            " /IM true /BPC 1 /D [1 0] /F /AHx ID\n" +
            hex +
            ">\nEI Q",
        );
      }
    }
    const content = objects.push(stream(commands.join("\n"))) - 1;
    refs.push(objects.length + " 0 R");
    objects.push(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " +
        fmt(w * scale) +
        " " +
        fmt(h * scale) +
        "] /Resources << /Font << /F 3 0 R /B 4 0 R >> >> /Contents " +
        content +
        " 0 R >>",
    );
    if (index % 4 === 3) await new Promise((r) => setTimeout(r, 0));
  }
  objects[2] =
    "<< /Type /Pages /Count " +
    refs.length +
    " /Kids [" +
    refs.join(" ") +
    "] >>";
  let out = "%PDF-1.4\n",
    xref = "xref\n0 " + objects.length + "\n0000000000 65535 f \n";
  for (let i = 1; i < objects.length; i++) {
    xref += String(out.length).padStart(10, "0") + " 00000 n \n";
    out += i + " 0 obj\n" + objects[i] + "\nendobj\n";
  }
  return new Blob(
    [
      out,
      xref +
        "trailer\n<< /Size " +
        objects.length +
        " /Root 1 0 R >>\nstartxref\n" +
        out.length +
        "\n%%EOF",
    ],
    { type: "application/pdf" },
  );
}
// Canvas encoders may omit physical resolution or set it to the screen default.
// Replace pHYs before IDAT without re-encoding the pixels.
async function withResolution(png: Blob, dpi: number) {
  const data = new DataView(await png.arrayBuffer());
  const chunk = new Uint8Array(21);
  const fields = new DataView(chunk.buffer);
  fields.setUint32(0, 9);
  fields.setUint32(4, 0x70485973); // pHYs
  const pixelsPerMeter = Math.round(dpi / 0.0254);
  fields.setUint32(8, pixelsPerMeter);
  fields.setUint32(12, pixelsPerMeter);
  chunk[16] = 1;
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, 17)) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  fields.setUint32(17, ~crc);
  for (let offset = 8; offset + 12 <= png.size;) {
    const type = data.getUint32(offset + 4);
    const next = offset + 12 + data.getUint32(offset);
    if (type === 0x70485973 || type === 0x49444154) {
      return new Blob(
        [
          png.slice(0, offset),
          chunk,
          png.slice(type === 0x70485973 ? next : offset),
        ],
        { type: png.type },
      );
    }
    offset = next;
  }
  throw Error("PNG data unavailable");
}
export async function image(c: Config, dpi: number) {
  const blob = new Blob([svg(c)], { type: "image/svg+xml" });
  if (!dpi) return blob;
  const { w, h } = dimensions(c);
  if (w * h * (dpi / 25.4) ** 2 > 20000000)
    throw Error("Choose 150 DPI for this paper size.");
  const canvas = document.createElement("canvas"),
    img = new Image();
  canvas.width = Math.round((w * dpi) / 25.4);
  canvas.height = Math.round((h * dpi) / 25.4);
  img.src = URL.createObjectURL(blob);
  try {
    await img.decode();
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error("PNG unavailable")))),
    );
    return withResolution(png, dpi);
  } finally {
    URL.revokeObjectURL(img.src);
  }
}
