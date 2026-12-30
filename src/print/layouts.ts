import type { Config, Form } from "./model.ts";

type Pen = {
  c: Config;
  x: number;
  y: number;
  W: number;
  H: number;
  line: (a: number, b: number, d: number, e: number, style?: string) => void;
  box: (a: number, b: number, w: number, h: number) => void;
  circle: (a: number, b: number, r: number, fill?: boolean) => void;
  heading: (
    text: string,
    x: number,
    y: number,
    size?: number,
    width?: number,
  ) => void;
  label: (
    text: string | number,
    x: number,
    y: number,
    size?: number,
    width?: number,
  ) => void;
};

function formPage(p: Pen, form: Form, name: string) {
  const { c, x, y, W, H, heading, line, box } = p;
  const g = c.gap,
    R = x + W,
    B = y + H;
  let top = y,
    bottom = B;
  if (!c.title) {
    heading(name, x, y + 5, 5.2);
    top += 10;
  }
  function row(
    names: string[],
    a: number,
    b: number,
    width: number,
    size: number,
  ) {
    const step = width / names.length;
    names.forEach((s, i) => heading(s, a + i * step + 1, b, size, step - 2));
  }
  if (form.top) {
    row(form.top, x, top + 3.5, W, 3.4);
    const depth = Math.min(14, H * 0.16);
    form.top.forEach((_, i) =>
      line(
        x + (i * W) / form.top!.length,
        top + depth,
        x + ((i + 1) * W) / form.top!.length - 2,
        top + depth,
      ),
    );
    top += depth + 4;
  }
  const footer = form.bottom;
  if (footer) {
    const depth = Math.min((bottom - top) * 0.28, 42);
    bottom -= depth;
    row(footer, x, bottom + 5, W, 3.4);
    footer.forEach((_, i) => {
      const a = x + (i * W) / footer.length;
      for (let b = bottom + Math.min(12, depth); b <= B + 0.001; b += g)
        line(a, b, a + W / footer.length - 2, b);
    });
    bottom -= 3;
  }
  if (form.totals) {
    const step = Math.min(10, ((bottom - top) * 0.43) / form.totals.length);
    bottom -= step * form.totals.length;
    form.totals.forEach((s, i) => {
      const b = bottom + (i + 1) * step;
      heading(s, x + W * 0.45, b - 1.4, Math.min(step * 0.55, 3.4), W * 0.28);
      line(x + W * 0.75, b, R, b);
    });
    bottom -= 2;
  }
  const fields = form.fields;
  if (fields) {
    const widthOf = (s: string) =>
      s === "Room and task"
        ? 3
        : [
              "Item",
              "Task",
              "Description",
              "New word",
              "Topic",
              "Evidence",
              "Interpretation",
              "Response",
              "Assignment",
              "Activity",
              "Destination",
              "Travel details",
              "Method",
              "Service",
              "Action",
              "Details",
              "Example sentence",
              "Milestone",
              "Actual result",
            ].includes(s)
          ? 1.7
          : 1;
    const weights = fields.map(widthOf),
      sum = weights.reduce((a, b) => a + b, 0);
    const rows = form.week
      ? 7
      : Math.max(1, Math.floor((bottom - top - 7) / g));
    const step = form.week
      ? (bottom - top - 7) / 7
      : Math.min(g, (bottom - top - 7) / rows);
    const end = top + 7 + rows * step;
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let a = x;
    fields.forEach((s, i) => {
      const width = (W * weights[i]) / sum;
      line(a, top, a, end);
      heading(s, a + 1, top + 4.7, 3.4, width - 2);
      if (form.week && i === 0)
        for (let j = 0; j < 7; j++)
          heading(
            days[(j + Number(c.monday)) % 7],
            a + 1,
            top + 7 + step * (j + 0.5) + 1,
            Math.min(3.4, step * 0.65),
            width - 2,
          );
      if (form.checks && (s === "Paid" || (fields.length === 8 && i > 0))) {
        const side = Math.min(4, step * 0.6, width * 0.55);
        for (let j = 0; j < rows; j++)
          box(
            a + (width - side) / 2,
            top + 7 + step * (j + 0.5) - side / 2,
            side,
            side,
          );
      }
      a += width;
    });
    line(R, top, R, end);
    line(x, top, R, top);
    for (let j = 0; j <= rows; j++)
      line(x, top + 7 + j * step, R, top + 7 + j * step, j ? "solid" : "major");
    return;
  }
  const sections = form.panels || form.lists || form.columns!;
  const cols = form.columns ? sections.length : 2;
  const width = (W + 4) / cols,
    height = (bottom - top + 3) / Math.ceil(sections.length / cols);
  sections.forEach((s, i) => {
    const a = x + (i % cols) * width,
      b = top + Math.floor(i / cols) * height;
    heading(s, a, b + 4, 3.8, width - 4);
    line(a, b + 6, a + width - 4, b + 6, "major");
    if (form.columns) {
      box(a, b + 6, width - 4, height - 9);
      for (let v = b + 6 + g; v < b + height - 5; v += g)
        line(a + 1, v, a + width - 5, v, "dotted");
      return;
    }
    const count = Math.max(1, Math.floor((height - 9) / g));
    const step = Math.min(g, (height - 9) / count);
    for (let j = 1; j <= count; j++) {
      const v = b + 6 + j * step;
      if (form.lists) box(a, v - 3.5, 3.5, 3.5);
      line(a + (form.lists ? 5 : 0), v, a + width - 4, v);
    }
  });
}

export function drawLayout(
  p: Pen,
  layout: true | Form,
  name: string,
  group: string,
) {
  if (layout !== true) return formPage(p, layout, name);
  const { c, x, W, H, line, box, circle, heading, label } = p;
  const { id, gap: g } = c,
    R = x + W,
    B = p.y + H,
    X = x + W / 2;
  let y = p.y;
  if (!c.title && !["graph", "art", "music"].includes(group)) {
    heading(name, x, y + 5, 5);
    y += 10;
  }
  const h = B - y,
    Y = y + h / 2;
  function grid(
    a: number,
    b: number,
    u: number,
    v: number,
    cols: number,
    rows: number,
    major = 0,
  ) {
    for (let i = 0; i <= cols; i++)
      line(
        a + (u * i) / cols,
        b,
        a + (u * i) / cols,
        b + v,
        major && i % major === 0 ? "major" : "solid",
      );
    for (let i = 0; i <= rows; i++)
      line(
        a,
        b + (v * i) / rows,
        a + u,
        b + (v * i) / rows,
        major && i % major === 0 ? "major" : "solid",
      );
  }
  function cells(
    width: number,
    height: number,
    paint: (a: number, b: number, u: number, v: number, i: number) => void,
  ) {
    const cols = Math.max(1, Math.floor(W / width)),
      rows = Math.max(1, Math.floor(h / height));
    const u = W / cols,
      v = h / rows;
    for (let i = 0; i < cols * rows; i++)
      paint(x + (i % cols) * u, y + Math.floor(i / cols) * v, u, v, i);
  }
  function ray(
    a: number,
    b: number,
    r: number,
    angle: number,
    style = "solid",
  ) {
    line(a, b, a + r * Math.cos(angle), b + r * Math.sin(angle), style);
  }
  const tau = Math.PI * 2;
  switch (id) {
    case "cross-grid-paper":
    case "dots-and-boxes": {
      const cross = id === "cross-grid-paper",
        inset = cross ? g * 0.18 : 1;
      const cols = Math.floor((W - 2 * inset) / g),
        rows = Math.floor((h - 2 * inset) / g);
      for (let i = 0; i <= cols; i++)
        for (let j = 0; j <= rows; j++) {
          const a = X + (i - cols / 2) * g,
            b = Y + (j - rows / 2) * g;
          if (cross) {
            line(a - inset, b, a + inset, b);
            line(a, b - inset, a, b + inset);
          } else circle(a, b, Math.max(0.55, c.weight), true);
        }
      break;
    }
    case "triangle-grid-paper": {
      const dy = (g * Math.sqrt(3)) / 2;
      for (let b = y; b <= B; b += dy) line(x, b, R, b);
      for (const dir of [-1, 1])
        for (let i = -Math.ceil(h / g); i <= Math.ceil((W + h) / g); i++) {
          const u = i * g,
            k = dir / Math.sqrt(3);
          const lo = Math.max(0, Math.min(-u / k, (W - u) / k)),
            hi = Math.min(h, Math.max(-u / k, (W - u) / k));
          if (hi > lo) line(x + u + k * lo, y + lo, x + u + k * hi, y + hi);
        }
      break;
    }
    case "brick-pattern-paper": {
      const rows = Math.floor(h / g);
      for (let i = 0; i <= rows; i++) {
        const b = y + i * g;
        line(x, b, R, b);
        if (i < rows)
          for (let a = x + (i % 2) * g; a < R; a += 2 * g) line(a, b, a, b + g);
      }
      line(R, y, R, y + rows * g);
      line(x, y, x, y + rows * g);
      break;
    }
    case "semi-log-graph-paper":
    case "log-log-graph-paper": {
      for (let decade = 0; decade < 3; decade++)
        for (let i = 1; i <= 9; i++) {
          const ratio = (decade + Math.log10(i)) / 3,
            style = i === 1 ? "major" : "solid";
          const b = B - h * ratio,
            a = x + W * ratio;
          line(x, b, R, b, style);
          if (id === "log-log-graph-paper") line(a, y, a, B, style);
        }
      if (id === "semi-log-graph-paper")
        for (let j = 0; j < 30; j++)
          line(
            x + (j * W) / 30,
            y,
            x + (j * W) / 30,
            B,
            j % 5 ? "solid" : "major",
          );
      box(x, y, W, h);
      break;
    }
    case "radar-chart": {
      const r = Math.min(W, h) / 2 - 9;
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 - Math.PI / 2,
          b = a + tau / 6;
        ray(X, Y, r, a);
        for (let j = 1; j <= 5; j++) {
          const d = (r * j) / 5;
          line(
            X + d * Math.cos(a),
            Y + d * Math.sin(a),
            X + d * Math.cos(b),
            Y + d * Math.sin(b),
          );
          if (!i) label(j, X + 1, Y - d + 3, 2.6);
        }
        const l = X + (r + 5) * Math.cos(a),
          t = Y + (r + 5) * Math.sin(a);
        line(l - 7, t, l + 7, t);
      }
      break;
    }
    case "music-staff-paper":
    case "grand-staff-paper":
    case "guitar-tablature": {
      const pair = id === "grand-staff-paper",
        tab = id === "guitar-tablature",
        n = tab ? 6 : 5;
      const depth = (pair ? 12 : n - 1) * g,
        count = Math.max(1, Math.floor(h / (depth + g * 3)));
      const gap = g,
        actual = depth;
      for (let j = 0; j < count; j++) {
        const b = y + ((j + 0.5) * h) / count - actual / 2;
        for (let k = 0; k < (pair ? 2 : 1); k++)
          for (let i = 0; i < n; i++) {
            const v = b + (k * 8 + i) * gap;
            if (tab) label("eBGDAE"[i], x, v + 0.8, Math.min(3, gap));
            line(tab ? x + 5 : x, v, R, v);
          }
        if (pair) line(x, b, x, b + actual, "major");
      }
      break;
    }
    case "guitar-chord-diagrams":
      cells(33, 46, (a, b, u, v) => {
        const w = Math.min(u - 9, (v - 17) * 0.86),
          l = a + (u - w) / 2;
        line(l, b + 6, l + w, b + 6);
        grid(l, b + 13, w, w * 1.12, 5, 5);
        line(l, b + 13, l + w, b + 13, "major");
      });
      break;
    case "rhythm-practice-sheet":
      cells(110, 29, (a, b, u, v) => {
        for (let i = 0; i < 16; i++)
          heading(
            ["" + (1 + Math.floor(i / 4)), "e", "+", "a"][i % 4],
            a + ((i + 0.5) * u) / 16 - 1,
            b + 4,
            3,
          );
        grid(a, b + 6, u, 7, 16, 1, 4);
        line(a, b + v - 4, a + u, b + v - 4);
      });
      break;
    case "one-point-perspective":
      for (let i = 0; i < 9; i++) {
        for (const a of [x, R]) line(X, Y, a, y + (h * i) / 8);
        if (i && i < 8) for (const b of [y, B]) line(X, Y, x + (W * i) / 8, b);
      }
      line(x, Y, R, Y, "major");
      circle(X, Y, 1, true);
      break;
    case "comic-strip-template": {
      const rows = Math.max(2, Math.round(h / 65)),
        v = (h + 4) / rows;
      for (let i = 0; i < rows; i++) {
        if (i % 3 === 0) box(x, y + i * v, W, v - 4);
        else {
          const split = W * (i % 3 === 1 ? 0.6 : 0.4);
          box(x, y + i * v, split - 2, v - 4);
          box(x + split + 2, y + i * v, W - split - 2, v - 4);
        }
      }
      break;
    }
    case "color-swatch-chart":
      cells(35, 34, (a, b, u, v) => {
        box(a + 2, b + 2, u - 4, v - 12);
        line(a + 2, b + v - 2, a + u - 2, b + v - 2);
      });
      break;
    case "portrait-proportion-guide":
      cells(60, 80, (a, b, u, v) => {
        const r = Math.min(u * 0.42, v * 0.33),
          cx = a + u / 2,
          cy = b + v / 2;
        for (let i = 0; i < 48; i++) {
          const t = (tau * i) / 48,
            s = t + tau / 48;
          line(
            cx + r * Math.cos(t),
            cy + r * 1.3 * Math.sin(t),
            cx + r * Math.cos(s),
            cy + r * 1.3 * Math.sin(s),
          );
        }
        line(cx, cy - r * 1.3, cx, cy + r * 1.3, "dashed");
        for (const k of [0, 0.65, 0.94])
          line(cx - r, cy + k * r, cx + r, cy + k * r, "dashed");
      });
      break;
    case "circle-practice-sheet":
      cells(38, 38, (a, b, u, v) => {
        const r = Math.min(u, v) * 0.38;
        circle(a + u / 2, b + v / 2, 0.45, true);
        for (let i = 0; i < 36; i++)
          circle(
            a + u / 2 + r * Math.cos((tau * i) / 36),
            b + v / 2 + r * Math.sin((tau * i) / 36),
            0.28,
            true,
          );
      });
      break;

    case "number-line-worksheet":
      cells(170, 22, (a, b, u, v) => {
        const steps = u >= 110 ? 20 : 10,
          t = b + v * 0.48;
        line(a, t, a + u, t);
        for (let i = 0; i <= steps; i++) {
          const z = a + 3 + (i * (u - 6)) / steps;
          line(z, t - 2, z, t + 2, i === steps / 2 ? "major" : "solid");
          const value = i - steps / 2;
          label(value, z - String(value).length * 0.8, t + 6, 2.9);
        }
      });
      break;
    case "ten-frame-worksheet":
      cells(73, 40, (a, b, u, v) => {
        const s = Math.min((u - 8) / 5, (v - 13) / 2);
        grid(a + (u - 5 * s) / 2, b + 2, 5 * s, 2 * s, 5, 2);
        line(a + u * 0.34, b + v - 3, a + u * 0.66, b + v - 3);
      });
      break;
    case "clock-face-worksheet":
      cells(55, 65, (a, b, u, v) => {
        const r = Math.min(u - 6, v - 13) / 2,
          cx = a + u / 2,
          cy = b + r + 2;
        circle(cx, cy, r);
        circle(cx, cy, 0.65, true);
        for (let j = 0; j < 60; j++) {
          const angle = (tau * j) / 60 - Math.PI / 2,
            dx = Math.cos(angle),
            dy = Math.sin(angle),
            inner = r - (j % 5 ? 1 : 2.4);
          line(cx + inner * dx, cy + inner * dy, cx + r * dx, cy + r * dy);
          if (j % 5 === 0) {
            const digit = String(j / 5 || 12);
            label(
              digit,
              cx + (r - 5) * dx - digit.length,
              cy + (r - 5) * dy + 1.2,
              3.5,
            );
          }
        }
        line(cx - 11, b + v - 3, cx + 11, b + v - 3);
      });
      break;
    case "fraction-wall": {
      const depth = h / 12;
      for (let i = 1; i <= 12; i++) {
        const b = y + (i - 1) * depth;
        label("1/" + i, x, b + depth * 0.6, Math.min(3.5, depth * 0.7));
        grid(x + 10, b, W - 10, depth * 0.82, i, 1);
      }
      break;
    }
    case "fraction-circles":
    case "angle-measurement-practice":
      cells(48, 56, (a, b, u, v, i) => {
        const cx = a + u / 2,
          cy = b + (v - 9) / 2,
          r = Math.min(u - 8, v - 15) / 2;
        if (id === "fraction-circles") {
          circle(cx, cy, r);
          const n = (i % 11) + 2;
          for (let j = 0; j < n; j++)
            ray(cx, cy, r, (tau * j) / n - Math.PI / 2);
        } else {
          const angle = ((15 + ((i * 35) % 155)) * Math.PI) / 180;
          ray(cx, cy + r * 0.4, r, 0);
          ray(cx, cy + r * 0.4, r, -angle);
          circle(cx, cy + r * 0.4, 0.45, true);
        }
        line(cx - 10, b + v - 4, cx + 10, b + v - 4);
      });
      break;
    case "multiplication-grid":
    case "hundred-chart":
    case "sudoku-grid":
    case "bingo-card":
    case "word-search-maker": {
      const n =
        id === "bingo-card"
          ? 5
          : id === "sudoku-grid"
            ? 9
            : id === "hundred-chart"
              ? 10
              : id === "multiplication-grid"
                ? 11
                : 12;
      const word = id === "word-search-maker",
        bingo = id === "bingo-card";
      const side = Math.min(W, h * (word ? 0.74 : bingo ? 0.89 : 1)),
        s = side / n,
        l = X - side / 2,
        b = word ? y : Y - side / 2 + (bingo ? side * 0.055 : 0);
      grid(l, b, side, side, n, n, n === 9 ? 3 : 0);
      if (n === 11 || n === 10) {
        const size = Math.min(5, s * 0.49);
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            if (n === 11 && i && j) continue;
            const text = String(n === 10 ? i * n + j + 1 : i || j || "x");
            heading(
              text,
              l + (j + 0.5) * s - text.length * size * 0.278,
              b + (i + 0.5) * s + size * 0.35,
              size,
            );
          }
        if (n === 11) {
          line(l, b + s, l + side, b + s, "major");
          line(l + s, b, l + s, b + side, "major");
        }
      } else if (bingo) {
        const size = Math.min(side * 0.08, 8);
        Array.from("BINGO").forEach((ch, i) =>
          heading(ch, l + s * (i + 0.5) - size * 0.35, b - size * 0.35, size),
        );
        const f = Math.min(5, s * 0.26);
        heading("FREE", X - f * 1.35, b + side / 2 + f * 0.35, f, s);
      } else if (word) {
        const v = B - b - side;
        for (let i = 0; i < 3; i++)
          for (let j = 1; j <= Math.floor(v / 7); j++)
            line(
              x + (i * W) / 3,
              b + side + j * 7,
              x + ((i + 1) * W) / 3 - 3,
              b + side + j * 7,
            );
      }
      break;
    }
    case "place-value-chart": {
      const cols = ["Thousands", "Hundreds", "Tens", "Ones"];
      cols.forEach((s, i) =>
        heading(s, x + (W * i) / 4 + 1, y + 5, 3.8, W / 4 - 2),
      );
      grid(x, y + 8, W, h - 8, 4, Math.max(2, Math.floor((h - 8) / 14)));
      break;
    }
    case "addition-practice":
      cells(46, 16, (a, b, u, v, i) => {
        const one = c.start + ((i * 7 + Math.floor(i / 10)) % 20),
          two = 1 + ((i * 3 + Math.floor(i / 5)) % 19);
        label(one + " + " + two + " =", a + 2, b + v * 0.62, 4.5);
        line(a + 26, b + v * 0.65, a + u - 3, b + v * 0.65);
      });
      break;
    case "bar-graph-worksheet": {
      const height = h - 14,
        step = height / 10;
      grid(x + 9, y, W - 9, height, 6, 10);
      for (let i = 0; i <= 10; i++)
        label(i, x + 1, y + height - i * step + 1.2, 3.2);
      for (let i = 0; i < 6; i++)
        line(
          x + 10 + (i * (W - 9)) / 6,
          B - 2,
          x + 8 + ((i + 1) * (W - 9)) / 6,
          B - 2,
        );
      break;
    }
    case "tic-tac-toe":
      cells(45, 50, (a, b, u, v) => {
        const s = Math.min(u - 10, v - 13) / 3,
          l = a + (u - 3 * s) / 2;
        for (let i = 1; i <= 2; i++) {
          line(l + i * s, b + 2, l + i * s, b + 2 + 3 * s, "major");
          line(l, b + 2 + i * s, l + 3 * s, b + 2 + i * s, "major");
        }
        label("Win", l, b + v - 3, 3);
        line(l + 8, b + v - 3, l + 3 * s, b + v - 3);
      });
      break;
    case "naval-battle-grid": {
      const wide = W > h;
      for (let i = 0; i < 2; i++) {
        const u = wide ? W / 2 : W,
          v = wide ? h : h / 2,
          side = Math.min(u - 11, v - 16);
        const a = x + (wide ? i * u : 0) + (u - side) / 2 + 2,
          b = y + (wide ? 0 : i * v) + 13;
        heading(i ? "Guesses" : "My fleet", a, b - 8, 3.6);
        grid(a, b, side, side, 10, 10);
        for (let j = 0; j < 10; j++) {
          const d = (side * (j + 0.5)) / 10,
            fs = Math.min(3, side / 14);
          label("ABCDEFGHIJ"[j], a + d - 1, b - 1, fs);
          label(j + 1, a - 5, b + d + 1, fs);
        }
      }
      break;
    }
    case "tournament-bracket": {
      for (let col = 0; col < 4; col++) {
        const count = 8 / 2 ** col,
          step = h / count,
          u = W / 4,
          a = x + u * col;
        for (let j = 0; j < count; j++) {
          const b = y + step * (j + 0.5);
          line(a, b, a + u, b);
          if (col < 3 && j % 2 === 0) line(a + u, b, a + u, b + step);
        }
      }
      heading("Winner", R - W / 4 + 2, Y + 5, 3, W / 4 - 2);
      break;
    }
    case "game-scorecard": {
      const rows = Math.min(20, Math.max(3, Math.floor(h / 10) - 2)),
        v = h / (rows + 2);
      grid(x, y, W, h, 5, rows + 2);
      heading("Round", x + 1, y + v * 0.6, 3, W / 5 - 2);
      for (let i = 1; i <= rows; i++) label(i, x + 2, y + v * (i + 0.6), 3.4);
      heading("Total", x + 1, B - v * 0.38, 3.4, W / 5 - 2);
      line(x, B - v, R, B - v, "major");
      break;
    }
    default:
      throw Error("Unknown layout");
  }
}
