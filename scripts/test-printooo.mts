import assert from "node:assert/strict";
import {
  templates,
  defaults,
  calendar,
  dimensions,
  validate,
  units,
  restore,
  sizes,
} from "../src/print/model.ts";
import { svg, draw } from "../src/print/draw.ts";
import { pdf } from "../src/print/output.ts";
import { share } from "../src/print/storage.ts";
assert.equal(new Set(templates.map((t) => t.id)).size, 101);
assert.equal(units.in, 25.4);
assert.equal(units.pt * 72, 25.4);
assert.equal(units["px (300 dpi)"] * 300, 25.4);
assert.deepEqual(calendar(2024, 2, true), { days: 29, offset: 3 });
assert.deepEqual(calendar(2100, 2, false), { days: 28, offset: 1 });
const base = defaults("graph-paper");
assert.equal(dimensions({ ...base, binding: 6 }).W, 180);
assert.equal(dimensions({ ...base, landscape: true }).w, 297);
assert.equal(restore({ ...base, version: 0 }).version, 1);
assert.throws(() => restore({}));
assert(
  !share({ ...base, title: "SECRET", footer: "SECRET" }).includes("SECRET"),
);
for (const p of [
  { gap: 0 },
  { width: NaN },
  { left: -1 },
  { ink: "red" },
  { top: 500 },
  { month: 13 },
  { size: "constructor" },
])
  assert(validate({ ...base, ...p }));
for (const t of templates) {
  const c = defaults(t.id);
  assert(svg(c).includes('width="210mm"'));
  assert(!svg(c).includes("NaN"));
  assert(draw(c).marks.length || t.id === "blank-paper");
}
const configs = Object.keys(sizes).map((size) => ({ ...base, size }));
const bytes = await (await pdf(configs)).text();
const boxes = Array.from(bytes.matchAll(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g));
assert.equal(boxes.length, configs.length);
boxes.forEach((box, i) =>
  sizes[configs[i].size].forEach((mm, j) =>
    assert(Math.abs(+box[j + 1] * units.pt - mm) < 0.001),
  ),
);
assert.equal(
  bytes.slice(
    +bytes.split("startxref\n")[1].split("\n")[0],
    +bytes.split("startxref\n")[1].split("\n")[0] + 4,
  ),
  "xref",
);
console.log(
  "Printooo geometry, registry, privacy, migration and PDF checks passed",
);
for (const id of [
  "hexagonal-paper",
  "polar-graph-paper",
  "coordinate-plane",
  "habit-tracker",
]) {
  assert(validate({ ...defaults(id), size: "A6", landscape: true, gap: 50 }));
}
for (const t of templates) {
  for (const size of Object.keys(sizes))
    for (const landscape of [false, true]) {
      const c = { ...defaults(t.id), size, landscape };
      if (validate(c)) {
        assert.equal(t.id, "yearly-calendar");
        continue;
      }
      const { marks, w, h } = draw(c);
      for (const m of marks) {
        const points = "points" in m ? m.points : [[m.x, m.y]];
        for (const [a, b] of points)
          assert(a >= 0 && b >= 0 && a <= w && b <= h, t.id + " " + size);
      }
    }
}
assert(!svg({ ...base, title: "<image href='private'/>" }).includes("<image"));
// One combined path for minor rules and one for centered major guides.
assert.equal((svg(base).match(/<path /g) || []).length, 2);
assert(svg(base).includes('stroke-width="0.5"'));
const marksFor = (id: string) =>
  draw({ ...defaults(id), year: 2024, month: 2 }).marks;
const labelsFor = (id: string) =>
  marksFor(id).flatMap((m) => ("text" in m ? [m.text] : []));
assert(labelsFor("habit-tracker").includes("February 2024"));
assert(labelsFor("habit-tracker").includes("29"));
assert(!labelsFor("habit-tracker").includes("30"));
assert(labelsFor("monthly-calendar").includes("Thu"));
assert.deepEqual(labelsFor("weekly-planner").slice(2, 4), [
  "Monday",
  "Tuesday",
]);
assert(validate({ ...defaults("habit-tracker"), size: "A6", gap: 30 }));
assert(
  (await (await pdf([defaults("weekly-planner")])).text()).includes("BT /B "),
);

assert.equal((await pdf(Array(60).fill(base))).type, "application/pdf");
await assert.rejects(pdf(Array(61).fill(base)), /60/);
await assert.rejects(
  pdf(Array(60).fill({ ...defaults("dot-grid-paper"), gap: 3 })),
  /dense/,
);
console.log("Preset bounds and workload guards passed");

const additions = templates.filter((t) => t.layout);
assert.equal(additions.length, 75);
const uniqueDrawings = new Set<string>();
for (const { id } of additions) {
  for (const config of [
    defaults(id),
    {
      ...defaults(id),
      size: "Letter",
      landscape: true,
      title: "My sheet",
      numbers: true,
    },
  ]) {
    const { marks } = draw(config);
    assert(marks.length > 3, id);
    assert(!/NaN|Infinity/.test(svg(config)), id);
    const bounds = dimensions(config);
    for (const mark of marks) {
      if ("text" in mark) continue;
      for (const [x, y] of "points" in mark
        ? mark.points
        : [
            [mark.x - mark.r, mark.y - mark.r],
            [mark.x + mark.r, mark.y + mark.r],
          ]) {
        assert(
          x >= bounds.x - 0.001 &&
            x <= bounds.x + bounds.W + 0.001 &&
            y >= bounds.y - 0.001 &&
            y <= bounds.y + bounds.H + 0.001,
          id + " outside margins",
        );
      }
    }
  }
  const signature = JSON.stringify(draw(defaults(id)).marks.slice(1));
  assert(!uniqueDrawings.has(signature), id);
  uniqueDrawings.add(signature);
}
assert.equal(labelsFor("hundred-chart").at(-1), "100");
assert.equal(
  labelsFor("weekly-meal-planner").filter((s) => s === "Mon").length,
  1,
);
assert.equal(draw(defaults("music-staff-paper")).marks.length % 5, 0);
console.log("75 additional layouts passed A4 and landscape Letter checks");
