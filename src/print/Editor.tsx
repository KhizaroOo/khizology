import { useState, useEffect, useMemo, useRef } from "react";
import {
  localDay,
  plannerHeading,
  shiftDay,
  templates,
  validDay,
  weekStart,
  alphabet,
  months,
  isHexColor,
  defaults,
  dimensions,
  find,
  restore,
  units,
  sizes,
  type Config,
} from "./model.ts";
import {
  empty,
  read,
  write,
  clear,
  share,
  type Library,
  type Sheet,
} from "./storage.ts";
import { svg } from "./draw.ts";
import { url } from "../utils/url";
import { printAnalytics } from "../utils/analytics";

const tracking = printAnalytics(templates);

const inkColors = {
  Black: "#000000", Charcoal: "#303547", Gray: "#9198a7",
  Navy: "#203b72", Blue: "#426894", Green: "#40836e",
  Ochre: "#a25f09", Coral: "#bd5042", Berry: "#a53269", Violet: "#7549ac",
};

function CustomInk({ ink, apply }: { ink: string; apply: (ink: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="custom-ink">
      <label>
        <span style={{ backgroundColor: ink }} />
        Pick color
        <input
          aria-label="Choose custom ink"
          type="color"
          value={ink}
          onChange={(e) => apply(e.target.value)}
        />
      </label>
      <input
        aria-label="Ink HEX"
        title="Six hexadecimal digits, for example #426894"
        onFocus={(e) => e.currentTarget.select()}
        placeholder="#RRGGBB"
        spellCheck={false}
        value={draft ?? ink.toUpperCase()}
        aria-invalid={draft !== null}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur();
        }}
        onChange={(e) => {
          const raw = e.target.value.trim();
          const hex = raw.startsWith("#") ? raw : "#" + raw;
          if (!isHexColor(hex)) return setDraft(raw);
          setDraft(null);
          if (hex.toLowerCase() !== ink.toLowerCase()) apply(hex.toLowerCase());
        }}
      />
    </div>
  );
}

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export default function Editor({ id, mascot }: { id: string; mascot: string }) {
  const t = find(id),
    [c, set] = useState(() => defaults(id)),
    [past, back] = useState<Config[]>([]),
    [future, forward] = useState<Config[]>([]);
  const [lib, library] = useState(empty),
    [locked, lock] = useState(false),
    [message, say] = useState(""),
    [busy, working] = useState(false);
  const [unit, setUnit] = useState<keyof typeof units>("mm"),
    [zoom, scale] = useState(0),
    [dpi, resolution] = useState(300),
    [preview, show] = useState(false),
    [packPage, setPackPage] = useState(1);
  const paperRef = useRef<HTMLDivElement>(null);
  function zoomBy(multiplier: number) {
    const sheet = paperRef.current;
    if (!sheet?.parentElement) return;
    const stage = sheet.parentElement;
    const available =
      stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft);
    if (available <= 0) return;
    const current = (100 * sheet.offsetWidth) / available;
    scale(Math.max(5, Math.min(400, current * multiplier)));
  }
  const favorite = lib.favorites.includes(id);
  function persist(next: Library) {
    if (locked)
      return say(
        "Storage unavailable. Check browser settings or clear damaged data.",
      );
    try {
      write(next);
      library(next);
      window.dispatchEvent(new Event("print-library"));
      say("Saved in this browser.");
    } catch (e) {
      say(String(e));
    }
  }
  useEffect(() => {
    const sync = () => {
      try {
        library(read());
      } catch {
        lock(true);
      }
    };
    window.addEventListener("print-library", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("print-library", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    try {
      const data = read();
      const hash = location.hash;
      if (hash.startsWith("#sheet=")) {
        const item = data.saved[Number(hash.slice(7))];
        if (item?.c.id === id) applyConfig(item.c);
      }
      const updated = {
        ...data,
        recent: [id, ...data.recent.filter((s) => s !== id)].slice(0, 8),
      };
      library(updated);
      write(updated);
    } catch {
      lock(true);
      say("Cannot read local data. Downloads still work.");
    }
    try {
      const hash = location.hash;
      if (hash.startsWith("#setup=") && hash.length < 8192) {
        const next = restore(JSON.parse(decodeURIComponent(hash.slice(7))));
        if (next.id === id) set({ ...next, date: "", title: "", header: "", footer: "" });
      }
    } catch {
      say("Invalid shared settings.");
    }
  }, [id]);
  const result = useMemo(() => {
    try {
      return { html: svg(c), error: "" };
    } catch (e) {
      return { html: "", error: (e as Error).message };
    }
  }, [c]);
  const { w, h } = dimensions(c);
  function change(p: Partial<Config>) {
    back([...past.slice(-39), c]);
    forward([]);
    applyConfig({ ...c, ...p });
  }
  function applyConfig(next: Config) {
    set(next);
    say(next.date && validDay(next.date) && (next.date !== c.date || next.monday !== c.monday)
      ? plannerHeading(next) : "");
  }
  function number(key: keyof Config, name: string, measure = true) {
    const factor = measure ? units[unit] : 1;
    return (
      <label>
        {name}
        {measure ? " (" + unit + ")" : ""}
        <input
          type="number"
          step={measure ? "any" : 1}
          value={
            Number.isFinite(c[key])
              ? Number(((c[key] as number) / factor).toFixed(4))
              : ""
          }
          onChange={(e) => change({ [key]: e.target.valueAsNumber * factor })}
        />
      </label>
    );
  }
  const toggle = (key: keyof Config, name: string) => (
    <label>
      <input
        type="checkbox"
        checked={!!c[key]}
        onChange={(e) => change({ [key]: e.target.checked })}
      />{" "}
      {name}
    </label>
  );
  function add(key: "pack" | "saved") {
    persist({ ...lib, [key]: [...lib[key], { name: t.name, c, qty: 1 }] });
  }
  const total = lib.pack.reduce((n, s) => n + s.qty, 0);
  const page = Math.min(packPage, total);
  const currentSheet =
    preview && total && total <= 60
      ? lib.pack.flatMap((s) => Array<Sheet>(s.qty).fill(s))[page - 1]
      : undefined;
  async function output(kind: string) {
    working(true);
    say("Preparing " + kind + "…");
    try {
      const mod = await import("./output.ts");
      const blob =
        kind === "Pack"
          ? await mod.pdf(lib.pack.flatMap((s) => Array(s.qty).fill(s.c)))
          : kind === "PDF"
            ? await mod.pdf([c])
            : await mod.image(c, kind === "PNG" ? dpi : 0);
      if (kind === "PDF") tracking.exported(id, "pdf", !!c.date);
      if (kind === "Pack") tracking.exported("pack", "pdf", lib.pack.some(s => !!s.c.date));
      download(
        blob,
        kind === "Pack" ? "printooo-pack.pdf" : id + "." + kind.toLowerCase(),
      );
      say("Download requested.");
    } catch (e) {
      say(String(e));
    } finally {
      working(false);
    }
  }
  function list(key: "saved" | "pack") {
    const items = lib[key];
    function update(next: Sheet[]) {
      persist({ ...lib, [key]: next });
    }
    return items.length ? (
      items.map((s, i) => {
        function edit(p: Partial<Sheet>) {
          update(items.map((a, j) => (j === i ? { ...a, ...p } : a)));
        }
        function move(j: number) {
          const a = items.slice();
          a.splice(i, 1);
          a.splice(j, 0, s);
          update(a);
        }
        return (
          <div className="row entry" key={i}>
            <img
              loading="lazy"
              width="48"
              height="68"
              alt=""
              src={url("/print/thumb/" + s.c.id + ".svg")}
            />
            <strong>
              {s.name}
              <small>
                {s.c.size} · {s.c.landscape ? "Landscape" : "Portrait"}
              </small>
            </strong>
            {key === "pack" ? (
              <>
                <label>
                  Copies{" "}
                  <select
                    value={s.qty}
                    onChange={(e) => edit({ qty: +e.target.value })}
                  >
                    {Array.from({ length: 60 }, (_, j) => (
                      <option key={j}>{j + 1}</option>
                    ))}
                  </select>
                </label>
                <button disabled={!i} onClick={() => move(i - 1)}>
                  Up
                </button>
                <button
                  disabled={i === items.length - 1}
                  onClick={() => move(i + 1)}
                >
                  Down
                </button>
              </>
            ) : (
              <>
                {s.c.id === id ? (
                  <button onClick={() => change(s.c)}>Reopen</button>
                ) : (
                  <a href={url("/print/" + s.c.id) + "#sheet=" + i}>Reopen</a>
                )}
                <button
                  onClick={() => {
                    const name = prompt("Sheet name", s.name)?.trim();
                    if (name) edit({ name: name.slice(0, 60) });
                  }}
                >
                  Rename
                </button>
                <button
                  onClick={() => persist({ ...lib, pack: [...lib.pack, s] })}
                >
                  Add saved copy to pack
                </button>
              </>
            )}
            <button
              onClick={() =>
                update([...items, { ...s, name: s.name + " copy" }])
              }
            >
              Duplicate
            </button>
            <button
              onClick={() =>
                confirm("Remove this sheet?") &&
                update(items.filter((_, j) => i !== j))
              }
            >
              Remove
            </button>
          </div>
        );
      })
    ) : (
      <p>
        {key === "pack"
          ? "Add a sheet above to start a pack."
          : "Save your current settings to reuse them here."}
      </p>
    );
  }
  const letters = alphabet(id);
  const form = typeof t.layout === "object" ? t.layout : undefined;
  const dated = [
    "monthly-calendar",
    "habit-tracker",
    "yearly-calendar",
  ].includes(id);
  const saved = lib.saved.some(
    (item) => JSON.stringify(item.c) === JSON.stringify(c),
  );
  const weekly = id === "weekly-planner";
  const step = weekly ? 7 : 1;
  const hasDay = validDay(c.date);
  const previous = hasDay ? shiftDay(c.date, -step) : "";
  const nextDay = hasDay ? shiftDay(c.date, step) : "";
  const [moreOptions, options] = useState(false);
  const [more, setMore] = useState(false);
  return (
    <>
      <header className="row heading">
        <img src={mascot} width="64" height="64" alt="Printooo" />
        <div>
          <h1>{t.name}</h1>
          <p>
            {!!t.gap && Number.isFinite(c.gap)
              ? c.gap +
                " mm " +
                (id === "graph-paper" ? "squares" : "spacing") +
                " · "
              : ""}
            {c.size} {c.landscape ? "landscape" : "portrait"}
          </p>
        </div>
        <button
          className="heart"
          aria-label="Favorite"
          aria-pressed={favorite}
          onClick={() =>
            persist({
              ...lib,
              favorites: favorite
                ? lib.favorites.filter((a) => a !== id)
                : [...lib.favorites, id],
            })
          }
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12Z" />
          </svg>
        </button>
        <fieldset className="row quick" disabled={busy || !!result.error}>
          <button className="primary" onClick={() => output("PDF")}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2v14m-6-6 6 6 6-6M3 15v6h18v-6" />
            </svg>
            Download PDF
          </button>
          <button onClick={() => {
            tracking.exported(id, "print", !!c.date);
            window.print();
          }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6Z" />
            </svg>
            Print
          </button>
        </fieldset>
      </header>
      <div className="desk">
        <div className="controls">
          <div className="row history">
            <h2>☷ Customize</h2>
            <button
              aria-label="Undo"
              title="Undo"
              disabled={!past.length}
              onClick={() => {
                applyConfig(past.at(-1)!);
                back(past.slice(0, -1));
                forward([c, ...future]);
              }}
            >
              ↶
            </button>
            <button
              aria-label="Redo"
              title="Redo"
              disabled={!future.length}
              onClick={() => {
                applyConfig(future[0]);
                back([...past, c]);
                forward(future.slice(1));
              }}
            >
              ↷
            </button>
            <button onClick={() => change(defaults(id))}>Reset</button>
          </div>

          {(weekly || id === "daily-planner") && (
            <div className="fields planner-dates">
              <label>
                <input type="checkbox" checked={!!c.date}
                  onChange={e => change({ date: e.target.checked ? localDay() : "" })} />
                Add dates
              </label>
              {c.date && <>
                <label>
                  {weekly ? "Day in week" : "Planner date"}
                  <input type="date" min="1900-01-01" max="2199-12-31"
                    value={c.date} aria-invalid={!hasDay}
                    onChange={e => {
                      if (e.target.value) change({ date: e.target.value });
                    }} />
                </label>
                <button type="button" disabled={!validDay(previous)}
                  onClick={() => change({ date: previous })}>
                  {weekly ? "Previous week" : "Previous day"}
                </button>
                <button type="button" disabled={!validDay(nextDay)}
                  onClick={() => {
                    change({ date: nextDay });
                    if (weekly) tracking.nextWeek();
                  }}>
                  {weekly ? "Next week" : "Next day"}
                </button>
                {weekly && hasDay && weekStart(c.date, c.monday) < weekStart(localDay(), c.monday) &&
                  lib.saved.some(s => s.c.id === id && s.c.date === c.date) && (
                  <button type="button" onClick={() => change({ date: localDay() })}>
                    Start this week
                  </button>
                )}
              </>}
            </div>
          )}
          <div className="fields">
            <label>
              Paper size
              <select
                value={c.size}
                onChange={(e) => change({ size: e.target.value })}
              >
                {[...Object.keys(sizes), "Custom"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {c.size === "Custom" && (
              <>
                {number("width", "Width")}
                {number("height", "Height")}
              </>
            )}

            {!!t.gap &&
              number(
                "gap",
                id === "hexagonal-paper" || id === "triangle-grid-paper"
                  ? "Side length"
                  : id === "brick-pattern-paper"
                    ? "Brick height"
                    : "Spacing",
              )}
            {dated && number("year", "Year", false)}
            {dated && id !== "yearly-calendar" && (
              <label>
                Month
                <select
                  value={c.month}
                  onChange={(e) => change({ month: Number(e.target.value) })}
                >
                  {months.map((month, i) => (
                    <option key={month} value={i + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(id.endsWith("calendar") ||
              id === "weekly-planner" ||
              form?.week) &&
              toggle("monday", "Monday first")}
            {id === "daily-planner" && number("start", "First hour", false)}
            {id === "addition-practice" &&
              number("start", "Start (0–18)", false)}
            {id === "storyboard-template" &&
              number("columns", "Columns", false)}
            {letters && (
              <label>
                First letter
                <select
                  value={1 + ((c.letter - 1) % letters.length)}
                  onChange={(e) => change({ letter: Number(e.target.value) })}
                >
                  {Array.from(letters, (letter, i) => (
                    <option
                      lang={id.startsWith("urdu") ? "ur" : "en"}
                      key={i}
                      value={i + 1}
                    >
                      {letter}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {id === "blank-paper" && (
              <label className="stationery">
                Optional title
                <input
                  value={c.title}
                  maxLength={60}
                  onChange={(e) => change({ title: e.target.value })}
                />
              </label>
            )}
          </div>
          <button
            className="expand"
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            {more ? "Fewer settings ⌃" : "More settings ⌄"}
          </button>
          <div className={more ? "advanced open" : "advanced"}>
            <strong>Orientation</strong>
            <div className="fields">
              {[false, true].map((value) => (
                <button
                  key={String(value)}
                  aria-pressed={value === c.landscape}
                  onClick={() => change({ landscape: value })}
                >
                  {value ? "Landscape" : "Portrait"}
                </button>
              ))}
            </div>
            <div className="ink-heading">
              <strong>Ink color</strong>
              <span aria-live="polite">
                {
                  Object.entries(inkColors).find(([, hex]) => hex === c.ink.toLowerCase())?.[0] ?? "Custom"}
              </span>
            </div>
            <div className="palette" role="group" aria-label="Ink presets">
              {Object.entries(inkColors).map(([name, ink]) => (
                <button
                  type="button"
                  key={ink}
                  title={name}
                  aria-label={name}
                  aria-pressed={ink === c.ink.toLowerCase()}
                  onClick={() => change({ ink })}
                >
                  <span style={{ backgroundColor: ink }} />
                </button>
              ))}
            </div>
            <CustomInk ink={c.ink} apply={(ink) => change({ ink })} />
            {c.economy && <small>Save ink prints in gray. Turn it off in Appearance and text to use this color.</small>}
            <details>
              <summary>Margins and binding</summary>
              <div className="fields">
                <label>
                  Units
                  <select
                    value={unit}
                    onChange={(e) =>
                      setUnit(e.target.value as keyof typeof units)
                    }
                  >
                    {Object.keys(units).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>

                {number("top", "Top")}
                {number("bottom", "Bottom")}
                {number("left", "Left")}
                {number("right", "Right")}
                {number("binding", "Binding")}
              </div>
              <div className="row">
                <button
                  onClick={() =>
                    change({
                      size: "A4",
                      gap: t.gap || 8,
                      landscape: false,
                      binding: 8,
                      left: 12,
                      right: 12,
                    })
                  }
                >
                  A4 binder
                </button>
                <button
                  onClick={() =>
                    change({
                      size: "Letter",
                      gap:
                        id === "graph-paper"
                          ? 6.35
                          : t.group === "music"
                            ? t.gap || 8
                            : Math.max(6.35, t.gap),
                      landscape: false,
                      binding: 0,
                      left: 15,
                      right: 15,
                    })
                  }
                >
                  US classroom
                </button>
              </div>
            </details>
            <details>
              <summary>Appearance and text</summary>
              <div className="fields">
                {toggle("economy", "Save ink")}
                <label>
                  Background
                  <input
                    type="color"
                    value={c.paper}
                    onChange={(e) => change({ paper: e.target.value })}
                  />
                </label>
                {number("opacity", "Opacity %", false)}
                {id !== "blank-paper" &&
                  number(
                    "weight",
                    id === "dot-grid-paper" ? "Dot radius" : "Stroke",
                  )}
                {!!t.gap &&
                  t.group !== "practice" &&
                  !t.layout &&
                  !["dot-grid-paper", "polar-graph-paper"].includes(id) && (
                    <label>
                      Lines
                      <select
                        value={c.style}
                        onChange={(e) => change({ style: e.target.value })}
                      >
                        {["solid", "dotted", "dashed"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  )}
                {(["title", "header", "footer"] as const)
                  .filter((k) => id !== "blank-paper" || k !== "title")
                  .map((k) => (
                    <label key={k}>
                      {k[0].toUpperCase() + k.slice(1)}
                      <input
                        maxLength={60}
                        value={c[k]}
                        onChange={(e) => change({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                {toggle("numbers", "Page numbers")}
              </div>
            </details>
            <p>
              For accurate sizing, print at <b>100% scale</b> or choose{" "}
              <b>Actual size</b>.
            </p>
          </div>
        </div>
        <div className="preview">
          <div className="row zoom">
            <strong>Live preview</strong>
            <select
              aria-label="Preview zoom"
              value={zoom === 0 ? 0 : zoom === 100 ? 100 : -1}
              onChange={(e) => scale(+e.target.value)}
            >
              <option value={0}>Fit page</option>
              <option value={100}>Fit width</option>
              {zoom !== 0 && zoom !== 100 && (
                <option value={-1}>{Math.round(zoom)}%</option>
              )}
            </select>
            <button aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
              −
            </button>
            <button aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
              +
            </button>
          </div>
          {result.error ? (
            <p role="alert">{result.error}</p>
          ) : (
            <div
              className="stage"
              role="region"
              aria-label="Sheet preview"
              tabIndex={0}
            >
              <div
                className="paper"
                ref={paperRef}
                style={{
                  width: zoom
                    ? zoom + "%"
                    : "min(100%, " + w / h + " * var(--fit-height))",
                }}
                dangerouslySetInnerHTML={{ __html: result.html }}
              />
            </div>
          )}
          <div className="row tools">
            <fieldset disabled={busy || !!result.error} className="row">
              <button
                disabled={saved}
                className={saved ? "saved" : ""}
                title="Keep this sheet and its text in this browser"
                onClick={() => add("saved")}
              >
                {saved ? "✓ Saved" : "Save for later"}
              </button>
              <button aria-label="Add to PDF pack" onClick={() => add("pack")}>
                <span aria-hidden="true">＋</span> Add to PDF pack
              </button>
            </fieldset>
            <button
              aria-expanded={moreOptions}
              aria-label="More options"
              title="More options"
              onClick={() => options(!moreOptions)}
            >
              •••
            </button>
            <small>
              {Number.isFinite(w + h)
                ? +w.toFixed(2) + " × " + +h.toFixed(2) + " mm"
                : "Check dimensions"}
            </small>
          </div>
          <p role="status">{message}</p>
          {moreOptions && (
            <section className="panel">
              <h2>More options</h2>
              <fieldset
                disabled={busy || !!result.error}
                className="row actions"
              >
                <button onClick={() => output("SVG")}>SVG</button>
                <button onClick={() => output("PNG")}>PNG</button>
                <select
                  aria-label="PNG resolution"
                  value={dpi}
                  onChange={(e) => resolution(+e.target.value)}
                >
                  <option value="150">150 DPI</option>
                  <option value="300">300 DPI</option>
                </select>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        location.origin +
                          location.pathname +
                          "#setup=" +
                          share(c),
                      );
                      say("Link copied without your text or dates.");
                    } catch {
                      say("Clipboard unavailable. Download settings instead.");
                    }
                  }}
                >
                  Share settings
                </button>
              </fieldset>
              <p>
                Saved sheets and packs keep your text and dates in this browser.
                Downloaded settings files include both. Setup links omit both.
              </p>
              <div className="row">
                <button
                  disabled={!!result.error}
                  onClick={() =>
                    download(new Blob([JSON.stringify(c)]), id + ".json")
                  }
                >
                  Download settings
                </button>
                <label>
                  Load settings
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        if (file.size > 8192) throw Error("File too large.");
                        const next = restore(JSON.parse(await file.text()));
                        if (next.id !== id)
                          throw Error(
                            "Open " +
                              find(next.id).name +
                              " to import this file.",
                          );
                        change(next);
                      } catch {
                        say("Choose a valid settings file for this template.");
                      }
                    }}
                  />
                </label>
              </div>
              <div>
                <button
                  className="danger"
                  onClick={() => {
                    if (
                      confirm(
                        "Clear saved sheets, packs, favorites and recent activity for Printooo?",
                      )
                    )
                      try {
                        clear();
                        library(empty);
                        window.dispatchEvent(new Event("print-library"));
                        lock(false);
                        say("Local data cleared.");
                      } catch {
                        say("Browser storage is unavailable.");
                      }
                  }}
                >
                  Delete saved data
                </button>
              </div>
            </section>
          )}
          {lib.saved.length > 0 && (
            <details className="panel">
              <summary>My saved sheets ({lib.saved.length})</summary>
              <p>Saved only in this browser, including your text and dates.</p>
              {list("saved")}
            </details>
          )}
          {total > 0 && (
            <details className="panel pack">
              <summary>
                My PDF pack · {total} {total === 1 ? "page" : "pages"}{" "}
                <span>Review pack</span>
              </summary>
              {list("pack")}
              {total > 60 && <p>Reduce the pack to 60 pages.</p>}
              <button
                disabled={!total || total > 60 || busy}
                onClick={() => output("Pack")}
              >
                Download pack PDF
              </button>
              <button
                disabled={!total || total > 60}
                onClick={() => show(!preview)}
              >
                {preview ? "Hide" : "Preview"} pack
              </button>
              {currentSheet && (
                <div>
                  <div className="row">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPackPage(page - 1)}
                    >
                      Previous
                    </button>
                    <span>
                      {currentSheet.name} · {page} of {total}
                    </span>
                    <button
                      disabled={page >= total}
                      onClick={() => setPackPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                  <div
                    className="paper"
                    style={{ maxWidth: 420 }}
                    dangerouslySetInnerHTML={{
                      __html: svg(currentSheet.c, page),
                    }}
                  />
                </div>
              )}
            </details>
          )}
        </div>
      </div>
      {!result.error && (
        <style>
          {"@media print{@page{size:" + w + "mm " + h + "mm;margin:0}}"}
        </style>
      )}
    </>
  );
}
