// Run with Playwright installed in a QA workspace and an Astro preview server.
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT_PATH || "playwright");
const home = process.env.PRINT_URL || "http://localhost:4398/print/";
for (const engine of (process.env.ENGINES || "chromium firefox webkit").split(
  " ",
)) {
  const b = await pw[engine].launch();
  try {
    const p = await b.newPage({
      viewport: { width: 375, height: 820 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(12000);
    const errors = [],
      leaks = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if ((r.url() + r.postData()).includes("PrivateTest"))
        leaks.push(r.method());
    });
    const open = async (id = "") => {
      await p.goto(home + (id ? id + "/" : ""), {
        waitUntil: "domcontentloaded",
      });
      if (id) {
        await p.locator(".desk").scrollIntoViewIfNeeded();
        await p
          .locator(".printooo astro-island:not([ssr])")
          .waitFor({ state: "attached" });
      }
    };
    const click = (name) =>
      p
        .getByRole("button", {
          name: name === "Add to PDF pack" ? /Add to PDF pack/ : name,
          exact: true,
        })
        .first()
        .click();
    const save = async (name, file) => {
      const [download] = await Promise.all([
        p.waitForEvent("download"),
        click(name),
      ]);
      await download.saveAs(join(tmpdir(), file));
    };
    await open();
    await p
      .getByRole("button", { name: "Decline", exact: true })
      .click({ timeout: 3500 })
      .catch(() => {});
    const ids = await p
      .locator(".sheet")
      .evaluateAll((nodes) => nodes.map((n) => n.dataset.id));
    assert.equal(ids.length, 101);
    await p.waitForTimeout(600);
    await p.getByRole("searchbox").last().fill("polar");
    await p.waitForTimeout(500);
    assert.equal(await p.locator(".sheet:visible").count(), 1);
    await p.getByRole("searchbox").last().fill("music guitar");
    assert.equal(await p.locator(".sheet:visible").count(), 2);
    await click("Reset filters");
    await p.locator(".categories summary").click();
    assert.equal(await p.locator(".categories nav a").count(), 15);
    await p.locator(".filters select").selectOption({ label: "Play" });
    assert.equal(await p.locator(".sheet:visible").count(), 8);
    // Pre-date settings captured from the V1 weekly planner and its V0 migration shape.
    const legacy = {
      version: 1, id: "weekly-planner", size: "A4", width: 210, height: 297,
      landscape: false, left: 12, right: 12, top: 12, bottom: 12, binding: 0,
      gap: 8, weight: 0.25, style: "solid", ink: "#426894", paper: "#ffffff",
      opacity: 85, economy: false, title: "", header: "", footer: "",
      numbers: false, month: 12, year: 2026, monday: true, start: 8, columns: 2, letter: 1,
    };
    for (const version of [0, 1]) {
      const config = { ...legacy, version, size: "Letter" };
      await p.evaluate(c => {
        const sheet = { name: "Weekly", qty: 1, c };
        localStorage.setItem("printooo.v1", JSON.stringify({
          version: 1, recent: [], favorites: [], saved: [sheet], pack: [sheet],
        }));
      }, config);
      await p.goto(home + "weekly-planner/#sheet=0");
      await p.waitForFunction(() => document.querySelector(".fields select")?.value === "Letter");
      await p.locator(".pack summary").click();
      await save("Download pack PDF", engine + "-legacy-" + version + ".pdf");
      await open();
      await p.goto(home + "weekly-planner/#setup=" + encodeURIComponent(JSON.stringify(config)));
      await p.waitForFunction(() => document.querySelector(".fields select")?.value === "Letter");
      assert.equal(await p.getByLabel("Add dates").isChecked(), false);
      await p.evaluate(() => localStorage.removeItem("printooo.v1"));
      await open();
    }
    await open("weekly-planner");
    const dates = p.getByLabel("Add dates");
    assert.equal(await dates.isChecked(), false);
    await dates.press("Space");
    const day = p.getByLabel("Day in week");
    await day.fill("2026-12-28");
    await p.getByRole("button", { name: "Next week" }).press("Enter");
    assert.equal(await day.inputValue(), "2027-01-04");
    const stage = p.locator(".stage");
    await stage.getByText("Week of 4 Jan 2027").waitFor();
    await click("Undo");
    assert.equal(await day.inputValue(), "2026-12-28");
    await p.getByLabel("Monday first").uncheck();
    await click("Next week");
    assert.equal(await day.inputValue(), "2027-01-04");
    await stage.getByText("Week of 3 Jan 2027").waitFor();
    await stage.getByText("Monday 4").waitFor();
    await click("Previous week");
    assert.equal(await day.inputValue(), "2026-12-28");
    await day.fill("2001-01-01");
    await click("Save for later");
    await p.reload();
    await p.getByText(/My saved sheets \(1\)/).click();
    await click("Reopen");
    assert.equal(await day.inputValue(), "2001-01-01");
    await click("Start this week");
    assert.notEqual(await day.inputValue(), "2001-01-01");
    await p.evaluate(() => localStorage.removeItem("printooo.v1"));
    await open("daily-planner");
    await dates.check();
    const daily = p.getByLabel("Planner date");
    await daily.fill("2028-02-28");
    await click("Next day");
    await stage.getByText("Tuesday 29 February 2028").waitFor();
    await click("Previous day");
    assert.equal(await daily.inputValue(), "2028-02-28");
    await dates.uncheck();
    await stage.getByText("Date", { exact: true }).waitFor();
    await open("graph-paper");
    await p.waitForTimeout(800);
    await click("More settings ⌄");
    const hex = p.getByLabel("Ink HEX");
    assert.equal(await p.locator(".palette button").count(), 10);
    await click("Violet");
    assert.equal(await hex.inputValue(), "#7549AC");
    await hex.fill("123abc");
    await hex.press("Enter");
    assert.equal(await hex.inputValue(), "#123ABC");
    await hex.fill("#zzz");
    await hex.press("Tab");
    assert.equal(await hex.inputValue(), "#123ABC");
    await click("Undo");
    assert.equal(await hex.inputValue(), "#7549AC");
    await click("Redo");
    assert.equal(await hex.inputValue(), "#123ABC");
    await p.emulateMedia({ colorScheme: "dark" });
    await p.keyboard.press("Tab");
    await p.locator(".fields input[type=number]").first().fill("0");
    await p.locator(".desk [role=alert]").waitFor();
    await click("Reset");
    await p.emulateMedia({ colorScheme: "light" });
    for (const width of [320, 375, 390, 430, 768, 820, 960, 961, 1024, 1280, 1440, 1920]) {
      await p.setViewportSize({ width, height: 850 });
      const over = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert(over <= 1, engine + " overflow at " + width);
    }
    await hex.fill("#123abc");
    await p.getByText("Appearance and text", { exact: true }).first().click();
    await p.locator(".fields input[maxlength]").first().fill("PrivateTest");
    await p.getByRole("button", { name: "Save for later" }).tap();
    await click("Add to PDF pack");
    await click("Undo");
    await click("Redo");
    await p.reload();
    await p.getByText(/My saved sheets \(1\)/).click();
    await click("Reopen");
    assert.equal(await hex.inputValue(), "#123ABC");
    assert((await p.locator(".stage").innerText()).includes("PrivateTest"));
    if (engine === "chromium") {
      await click("More options");
      await save("Download settings", "printooo-test.json");
      await click("Reset");
      await p
        .locator(".printooo input[type=file]")
        .setInputFiles(join(tmpdir(), "printooo-test.json"));
      await p.locator(".stage").getByText("PrivateTest").waitFor();
      await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await click("Share settings");
      const href = await p.evaluate(() => navigator.clipboard.readText());
      assert(href.includes("#setup=") && !href.includes("PrivateTest"));
    }
    await click("Reset");
    assert.equal(await hex.inputValue(), "#426894");
    await hex.fill("#123abc");
    await save("Download PDF", engine + ".pdf");
    if (engine !== "chromium") await click("More options");
    await save("SVG", engine + ".svg");
    // Default 85% opacity blends the ink with white paper.
    assert.match(await p.locator(".stage").innerHTML(), /#3658c6/i);
    assert.match(readFileSync(join(tmpdir(), engine + ".svg"), "utf8"), /#3658c6/i);
    await save("PNG", engine + ".png");
    const png = readFileSync(join(tmpdir(), engine + ".png"));
    assert.equal(png.readUInt32BE(16), 2480);
    assert.equal(png.readUInt32BE(20), 3508);
    const phys = png.indexOf("pHYs");
    assert(phys > 0);
    assert.equal(png.readUInt32BE(phys + 4), 11811);
    assert.equal(png.readUInt32BE(phys + 8), 11811);
    await p.locator(".fields select").first().selectOption("Letter");
    await click("Add to PDF pack");
    await p.getByText(/My PDF pack · 2/).click();
    await click("Preview pack");
    await click("Next");
    await p.getByText(/2 of 2/).waitFor();
    await save("Download pack PDF", engine + "pack.pdf");
    if (engine === "chromium") {
      await p.pdf({
        path: join(tmpdir(), "browserprint.pdf"),
        preferCSSPageSize: true,
      });
      await p.setViewportSize({ width: 320, height: 800 });
      for (const id of ids) {
        await open(id);
        await p.locator(".stage svg").waitFor();
        if (process.env.PROOF) {
          await save("Download PDF", "print-v2/" + id + ".pdf");
          await p
            .locator(".stage")
            .screenshot({ path: join(tmpdir(), "print-v2/" + id + ".png") });
        }
        await p.waitForTimeout(120);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          )
        )
          assert.fail("overflow " + id);
        if (id === "urdu-handwriting-practice")
          await save("Download PDF", "urdu.pdf");
      }
    }
    await open("dot-grid-paper");
    await p.locator(".stage svg path").waitFor();
    assert.equal(await p.locator(".stage svg path").count(), 1);
    // Rasterize the downloaded SVG at 5 px/mm to catch missing round-capped dots.
    const dots = await p.locator(".stage svg").evaluate(async (svg) => {
      const img = new Image();
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1050;
      canvas.height = 1485;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 1050, 1485);
      return [
        ctx.getImageData(60, 60, 1, 1).data[0],
        ctx.getImageData(70, 70, 1, 1).data[0],
      ];
    });
    assert(dots[0] < 200 && dots[1] === 255, engine + " dot contrast " + dots);
    await p.getByRole("region", { name: "Sheet preview" }).focus();
    await p.keyboard.press("ArrowDown");
    await p.setViewportSize({ width: 768, height: 1024 });
    await p.evaluate(() => (document.documentElement.style.zoom = "200%"));
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      engine + " 200% overflow",
    );
    await p.evaluate(() => (document.documentElement.style.zoom = ""));
    await p.getByLabel("Preview zoom").selectOption("100");
    await p.waitForFunction(
      () => document.querySelector(".stage .paper")?.style.width === "100%",
    );
    const originalWidth = await p
      .locator(".stage .paper")
      .evaluate((s) => s.clientWidth);
    await click("Zoom in");
    await p.waitForFunction(
      (width) => document.querySelector(".stage .paper").clientWidth > width,
      originalWidth,
    );
    assert.equal(await p.locator(".stage svg").getAttribute("width"), "210mm");
    await p.getByLabel("Preview zoom").selectOption("0");
    assert.deepEqual(errors, []);
    assert.deepEqual(leaks, []);
    console.log(engine, "passed");
  } finally {
    await b.close();
  }
}
