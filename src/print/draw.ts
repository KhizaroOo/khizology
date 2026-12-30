import {
  plannerHeading,
  weekStart,
  shiftDay,
  habitLayout,
  alphabet,
  months,
  calendar,
  dimensions,
  find,
  validate,
  type Config,
} from "./model.ts";
import { drawLayout } from "./layouts.ts";
export type Point = [number, number];
export type Mark =
  | { points: Point[]; dash: string }
  | { x: number; y: number; size: number; text: string; bold: boolean }
  | { x: number; y: number; r: number; fill: boolean };
export function draw(c: Config, page = 1) {
  const error = validate(c);
  if (error) throw Error(error);
  const { x, y, w, h, W, H } = dimensions(c),
    R = x + W,
    B = y + H,
    X = x + W / 2,
    Y = y + H / 2,
    g = c.gap,
    id = c.id;
  const marks: Mark[] = [];
  const path = (points: Point[], dash = c.style) => {
    marks.push({ points, dash });
  };
  const line = (a: number, b: number, d: number, e: number, dash = c.style) =>
    path(
      [
        [a, b],
        [d, e],
      ],
      dash,
    );
  const box = (a: number, b: number, u: number, v: number) =>
    path(
      [
        [a, b],
        [a + u, b],
        [a + u, b + v],
        [a, b + v],
        [a, b],
      ],
      "solid",
    );
  const circle = (a: number, b: number, r: number, fill = false) =>
    marks.push({ x: a, y: b, r, fill });
  function label(
    text: string | number,
    a: number,
    b: number,
    size = 4,
    width = W,
    bold = false,
  ) {
    if (text !== "")
      marks.push({
        text: String(text),
        bold,
        x: a,
        y: b,
        size: Math.min(size, width / Math.max(1, String(text).length * 0.8)),
      });
  }
  const heading = (text: string, a: number, b: number, size = 4, width = W) =>
    label(text, a, b, size, width, true);
  heading(c.title, x, c.top + 6, 5);
  label(c.header, x, y - 2, 3.5);
  label(c.footer, x, B + 6, 3, W - 12);
  if (c.numbers) label(page, R - 9, B + 6, 3);
  const { group, layout, name } = find(id);
  if (layout)
    drawLayout(
      { c, x, y, W, H, line, box, circle, heading, label },
      layout,
      name,
      group,
    );
  else if (id === "print-calibration") {
    box(X - 25, Y - 25, 50, 50);
    heading("50 mm", X - 7, Y + 1);
    label("Measure both sides at 100%", X - 20, Y + 5, 3);
    for (let i = 0; i <= 50; i += 5) {
      const tick = i % 10 === 0 ? 3 : 1.5;
      line(X - 25 + i, Y - 25, X - 25 + i, Y - 25 + tick);
      line(X - 25, Y - 25 + i, X - 25 + tick, Y - 25 + i);
    }
  } else if (id === "polar-graph-paper") {
    const radius = Math.floor(Math.min(W, H) / 2 / g) * g;
    for (let i = g; i <= radius + 0.00001; i += g) circle(X, Y, i);
    for (let i = 0; i < 12; i++) {
      const dx = radius * Math.cos((Math.PI * i) / 12),
        dy = radius * Math.sin((Math.PI * i) / 12);
      line(X - dx, Y - dy, X + dx, Y + dy, i % 6 === 0 ? "major" : "solid");
    }
    // Angle labels sit outside the grid without changing its ring spacing.
    if (Math.min(W, H) / 2 - radius >= 5) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          deg = String(i * 30);
        label(
          deg,
          X + (radius + 3) * Math.cos(a) - deg.length * 0.76,
          Y - (radius + 3) * Math.sin(a) + 1,
          2.7,
        );
      }
    }
  } else if (id === "hexagonal-paper") {
    const dy = (g * Math.sqrt(3)) / 2;
    for (let i = 0; x + 2 * g + 1.5 * g * i <= R; i++)
      for (let b = y + dy * (1 + (i % 2)); b + dy <= B; b += 2 * dy) {
        const a = x + g + 1.5 * g * i;
        path([
          [a - g, b],
          [a - g / 2, b - dy],
          [a + g / 2, b - dy],
          [a + g, b],
          [a + g / 2, b + dy],
          [a - g / 2, b + dy],
          [a - g, b],
        ]);
      }
  } else if (id === "isometric-paper") {
    const pitch = (g * Math.sqrt(3)) / 2;
    for (let a = x; a <= R; a += pitch) line(a, y, a, B);
    // Clip both slopes to the printable rectangle, preserving the same lattice origin.
    for (const direction of [-1, 1]) {
      const slope = direction / Math.sqrt(3);
      const reach = Math.ceil((W * Math.abs(slope)) / g);
      for (let i = -reach; i <= Math.ceil(H / g) + reach; i++) {
        const offset = i * g;
        const top = -offset / slope,
          bottom = (H - offset) / slope;
        const l = Math.max(0, Math.min(top, bottom));
        const r = Math.min(W, Math.max(top, bottom));
        if (l < r)
          line(x + l, y + offset + slope * l, x + r, y + offset + slope * r);
      }
    }
  } else if (id === "dot-grid-paper") {
    for (let a = x; a <= R; a += g)
      for (let b = y; b <= B; b += g) circle(a, b, c.weight, true);
  } else if (group === "graph" || id === "drawing-reference-grid") {
    const axes = id === "coordinate-plane",
      ref = group === "art";
    // Center complete cells, leaving an indexing gutter outside the drawing.
    const gutter = ref ? 6 : 0;
    const cells = (span: number) =>
      axes ? 2 * Math.floor(span / (2 * g)) : Math.floor((span - gutter) / g);
    const cols = cells(W),
      rows = cells(H);
    const l = X + (gutter - cols * g) / 2,
      top = Y + (gutter - rows * g) / 2;
    for (let i = 0; i <= cols; i++) {
      const a = l + i * g,
        k = i - cols / 2;
      line(
        a,
        top,
        a,
        top + rows * g,
        (axes ? k === 0 : i % 5 === 0) ? "major" : c.style,
      );
      if (ref && i < cols) label(i + 1, a + g / 2 - 1.5, top - 1.5, 3.2);
      if (axes && k && i < cols && k % Math.ceil(8 / g) === 0)
        label(k, a + 0.7, Y + 4, 2.8, g - 1);
    }
    for (let i = 0; i <= rows; i++) {
      const b = top + i * g,
        k = rows / 2 - i;
      line(
        l,
        b,
        l + cols * g,
        b,
        (axes ? k === 0 : i % 5 === 0) ? "major" : c.style,
      );
      if (ref && i < rows) label(i + 1, l - 5, b + g / 2 + 1, 3, 4.8);
      if (axes && k && i > 0 && k % Math.ceil(8 / g) === 0)
        label(k, X + 0.7, b - 1, 2.8, g - 1);
    }
    if (axes) {
      heading("x", l + cols * g - 4, Y - 1, 3.6);
      heading("y", X - 4, top + 4, 3.6);
      label("0", X - 3, Y + 4, 2.8);
    }
  } else if (group === "writing" && id !== "blank-paper") {
    const cornell = id === "cornell-notes",
      end = cornell ? y + H * 0.8 : B;
    if (cornell) {
      line(x, end, R, end, "major");
      heading("Summary", x, end + 5, 3.6);
      heading("Recall", x, y + 5, 3.6);
      heading("Notes", x + W * 0.3 + 2, y + 5, 3.6);
    }
    if (cornell || id === "notebook-paper")
      line(
        x + W * (cornell ? 0.3 : 0.13),
        y,
        x + W * (cornell ? 0.3 : 0.13),
        end,
      );
    for (
      let b = y + (cornell ? 8 : g);
      b <= end - (cornell ? g * 0.65 : 0);
      b += g
    )
      line(x, b, R, b);
  } else if (group === "practice") {
    const rtl = id.startsWith("urdu"),
      letters = alphabet(id);
    const sample = letters ? Math.min(g * (rtl ? 1 : 1.65), W * 0.4) : 0;
    const l = rtl ? x : x + sample,
      r = rtl ? R - sample : R;
    for (let i = 0; y + (i + 1) * g <= B; i++) {
      const b = y + i * g,
        s = letters[(c.letter - 1 + i) % letters.length];
      line(l, b, r, b);
      line(l, b + g * 0.375, r, b + g * 0.375, "dashed");
      line(l, b + g * 0.75, r, b + g * 0.75, "major");
      if (s)
        label(
          rtl ? s : s + " " + s.toLowerCase(),
          rtl ? R - sample + 1 : x + 1,
          b + g * 0.75,
          g * (rtl ? 0.76 : 0.82),
          sample - 2,
        );
    }
  } else if (id.endsWith("calendar")) {
    const annual = id === "yearly-calendar";
    const cols = annual ? (W > H ? 4 : 3) : 1;
    const u = W / cols,
      v = annual ? (H * cols) / 12 : H;
    const days = c.monday
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 0; i < (annual ? 12 : 1); i++) {
      const m = annual ? i + 1 : c.month,
        { days: count, offset } = calendar(c.year, m, c.monday);
      const a = x + (i % cols) * u,
        b = y + Math.floor(i / cols) * v;
      const width = annual ? u - 4 : u,
        dx = width / 7;
      const header = annual ? Math.min(15, v * 0.29) : Math.min(24, H * 0.24);
      const rows = annual ? 6 : Math.ceil((count + offset) / 7);
      const dy = (v - header - (annual ? 3 : 0)) / rows;
      const size = Math.min(annual ? 3.8 : 4.4, dy * 0.68, dx * 0.55);
      heading(
        months[m - 1] + " " + c.year,
        a,
        b + header * 0.39,
        annual ? 4.5 : 6.5,
        width,
      );
      line(a, b + header * 0.55, a + width, b + header * 0.55, "major");
      days.forEach((name, j) => {
        const day = annual ? name[0] : name,
          fs = Math.min(size, header * 0.25);
        heading(
          day,
          a + (j + 0.5) * dx - day.length * fs * 0.31,
          b + header * 0.9,
          fs,
          dx,
        );
      });
      if (!annual) {
        for (let j = 0; j <= 7; j++)
          line(a + j * dx, b + header, a + j * dx, B);
        for (let j = 0; j <= rows; j++)
          line(a, b + header + j * dy, a + width, b + header + j * dy);
      }
      for (let n = 1; n <= count; n++) {
        const pos = n + offset - 1;
        const left = a + (pos % 7) * dx,
          top = b + header + Math.floor(pos / 7) * dy;
        label(
          n,
          left + (annual ? dx / 2 - String(n).length * size * 0.278 : 1.6),
          top + size * 1.25,
          size,
        );
      }
    }
  } else if (group === "planning" || group === "records") {
    const habit = id === "habit-tracker",
      daily = id === "daily-planner",
      weekly = id === "weekly-planner";
    const period = c.date ? plannerHeading(c) : habit
      ? months[c.month - 1] + " " + c.year
      : daily || id === "to-do-list"
        ? "Date"
        : weekly
          ? "Week of"
          : id === "reading-tracker"
            ? "Year"
            : "Month";
    const stacked = c.date && !c.title && W < 135;
    const top = y + (stacked ? 16 : 12),
      available = B - top;
    if (!c.title) heading(find(id).name, x, y + 6, 5.4, W * 0.54);
    const field = R - W * 0.43;
    if (stacked) heading(period, x, y + 12, 3.6, W);
    else if (c.date && c.title) heading(period, x, y + 6, 3.6);
    else heading(period, field, y + 6, 3.6, W * 0.42);
    if (!habit && !c.date)
      line(
        field + Math.min(W * 0.23, period.length * 2.3 + 2),
        y + 7,
        R,
        y + 7,
        "solid",
      );
    if (group === "planning") {
      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const start = weekly && c.date ? weekStart(c.date, c.monday) : "";
      const rows = weekly
        ? days.map((_, i) => {
            const day = days[(i + Number(c.monday)) % 7];
            return start ? day + " " + Number(shiftDay(start, i).slice(-2)) : day;
          })
        : daily
          ? Array.from(
              {
                length: Math.min(
                  24 - c.start,
                  Math.max(1, Math.floor(available / 8)),
                ),
              },
              (_, i) => String(c.start + i).padStart(2, "0") + ":00",
            )
          : [
              "Goal",
              "Week 1",
              "Week 2",
              "Week 3",
              "Week 4",
              "Week 5",
              "Review",
            ];
      const row = available / rows.length,
        split = x + Math.min(W * 0.3, daily ? 19 : 29);
      line(x, top, R, top, "major");
      line(split, top, split, B, "solid");
      rows.forEach((name, i) => {
        const b = top + i * row;
        heading(name, x + 1, b + Math.min(6, row * 0.7), 3.8, split - x - 2);
        if (!daily) {
          const n = Math.max(1, Math.floor(row / 8));
          for (let j = 1; j < n; j++)
            line(split + 3, b + (j * row) / n, R, b + (j * row) / n, "dotted");
        }
        line(x, b + row, R, b + row);
      });
    } else if (id === "to-do-list") {
      for (let b = top; b + g <= B + 0.00001; b += g) {
        const baseline = b + g * 0.82;
        box(x, baseline - 4, 4, 4);
        line(x + 7, baseline, R, baseline);
      }
    } else {
      // Give names and descriptions more space than dates, amounts or ratings.
      const reading = id === "reading-tracker",
        expense = id === "expense-tracker";
      const fields = reading
        ? ["Title", "Author", "Finished", "Rating"]
        : expense
          ? ["Date", "Item", "Category", "Cost"]
          : ["Category", "Target", "Actual", "Balance"];
      const fractions = reading
        ? [0, 0.41, 0.68, 0.87]
        : expense
          ? [0, 0.19, 0.59, 0.83]
          : [0, 0.37, 0.58, 0.79];
      const {
        days: totalDays,
        blocks,
        height: blockHeight,
      } = habit
        ? habitLayout(c, W, H)
        : { days: 0, blocks: 1, height: available };
      for (let index = 0; index < blocks; index++) {
        const start = top + index * (blockHeight + 5);
        const first = Math.floor((index * totalDays) / blocks);
        const count = Math.floor(((index + 1) * totalDays) / blocks) - first;
        const names = habit
          ? [
              "Habit",
              ...Array.from({ length: count }, (_, i) => String(first + i + 1)),
            ]
          : fields;
        const position = (i: number) =>
          i === names.length
            ? R
            : x +
              W *
                (habit
                  ? i
                    ? 0.24 + (0.76 * (i - 1)) / count
                    : 0
                  : fractions[i]);
        const rows = Math.floor((blockHeight - 7 + 0.00001) / g);
        const end = start + 7 + rows * g;
        names.forEach((name, i) => {
          const a = position(i),
            width = position(i + 1) - a;
          line(a, start, a, end);
          const day = habit && i > 0;
          const size = day ? Math.min(3.2, width * 0.55) : 3.6;
          heading(
            name,
            a + (day ? (width - name.length * size * 0.556) / 2 : 1.3),
            start + 4.8,
            size,
            width - (day ? 0.2 : 2),
          );
        });
        line(R, start, R, end);
        line(x, start, R, start, "solid");
        line(x, start + 7, R, start + 7, "major");
        for (let i = 1; i <= rows; i++)
          line(x, start + 7 + i * g, R, start + 7 + i * g);
      }
    }
  } else if (id === "storyboard-template") {
    const u = (W + 4) / c.columns,
      v = ((u - 4) * 9) / 16 + 14;
    const extra = (H % v) / Math.floor(H / v);
    for (let i = 0; (Math.floor(i / c.columns) + 1) * v <= H; i++) {
      const a = x + (i % c.columns) * u,
        b = y + Math.floor(i / c.columns) * (v + extra);
      box(a, b, u - 4, v - 14);
      heading(String(i + 1).padStart(2, "0"), a, b + v - 5, 3.5);
      line(a + 7, b + v - 5, a + u - 4, b + v - 5);
    }
  }
  return { marks, w, h };
}
export function colors(c: Config) {
  const paper = c.economy ? "#ffffff" : c.paper,
    ink = c.economy ? "#999999" : c.ink;
  const rgb = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return {
    paper,
    ink:
      "#" +
      [1, 3, 5]
        .map((i) =>
          Math.round(
            rgb(paper, i) + ((rgb(ink, i) - rgb(paper, i)) * c.opacity) / 100,
          )
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
  };
}
export const majorWeight = (c: Config) =>
  Math.min(c.weight * 2, c.weight + 0.4);
export const pattern = (style: string) =>
  style === "dashed" ? "2 1" : style === "dotted" ? "0.1 1" : "";
export function svg(c: Config, page = 1) {
  const { marks, w, h } = draw(c, page),
    { ink, paper } = colors(c);
  // Combine equal strokes into one path. A dense grid needs only one DOM node.
  const paths = new Map<string, string[]>();
  const labels: string[] = [],
    dots = new Map<number, string[]>(),
    rings: string[] = [];
  const n = (value: number) => Math.round(value * 10000) / 10000;
  for (const m of marks) {
    if ("points" in m) {
      if (!paths.has(m.dash)) paths.set(m.dash, []);
      paths
        .get(m.dash)!
        .push("M" + m.points.map(([a, b]) => n(a) + " " + n(b)).join("L"));
    } else if ("r" in m) {
      if (m.fill) {
        if (!dots.has(m.r)) dots.set(m.r, []);
        dots.get(m.r)!.push("M" + n(m.x) + " " + n(m.y) + "h0");
      } else
        rings.push(
          '<circle cx="' + m.x + '" cy="' + m.y + '" r="' + m.r + '"/>',
        );
    } else {
      const text = m.text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
      labels.push(
        "<text " +
          (m.bold ? 'font-weight="bold" ' : "") +
          'font-size="' +
          n(m.size) +
          '" x="' +
          n(m.x) +
          '" y="' +
          n(m.y) +
          '">' +
          text +
          "</text>",
      );
    }
  }
  const lines = Array.from(
    paths,
    ([style, segments]) =>
      "<path " +
      (style === "major" ? 'stroke-width="' + majorWeight(c) + '" ' : "") +
      'stroke-dasharray="' +
      (pattern(style) || "none") +
      '" d="' +
      segments.join("") +
      '"/>',
  ).join("");
  const points = Array.from(
    dots,
    ([r, positions]) =>
      '<path stroke-width="' + 2 * r + '" d="' + positions.join("") + '"/>',
  ).join("");
  const text = labels.length
    ? '<g fill="' +
      ink +
      '" font-family="Arial,sans-serif">' +
      labels.join("") +
      "</g>"
    : "";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    'mm" height="' +
    h +
    'mm" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" role="img" aria-label="' +
    find(c.id).name +
    ' preview"><rect width="100%" height="100%" fill="' +
    paper +
    '"/><g stroke="' +
    ink +
    '" fill="none" stroke-width="' +
    c.weight +
    '" stroke-linecap="round">' +
    lines +
    points +
    rings.join("") +
    "</g>" +
    text +
    "</svg>"
  );
}
