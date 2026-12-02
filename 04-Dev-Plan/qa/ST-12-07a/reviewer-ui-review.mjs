// Independent native-input UI review. Synthetic config/storage fixtures are explicitly labelled.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)),
  repo = resolve(process.env.REVIEW_REPO ?? resolve(here, "../../..")),
  game = join(repo, "game"),
  out = resolve(
    process.env.REVIEW_OUT ??
      join(game, ".prototype3d-playtests/audio-access-review"),
  );
await mkdir(out, { recursive: true });
const require = createRequire(join(game, "package.json")),
  { chromium, devices } = require("playwright"),
  { preview } = require("vite");
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex"),
  raw = JSON.parse(await readFile(join(game, "dist/data/audio.json"))),
  steps = 1 / raw.mix.sliderStep;
const sourcePaths = [
  "game/index.html",
  "game/src/prototype3d/audio-panel.ts",
  "game/src/prototype3d/style.css",
  "game/src/prototype3d/main.ts",
  "game/src/prototype3d/input.ts",
  "game/src/prototype3d/verdant-audio.ts",
];
const sources = Object.fromEntries(
  await Promise.all(
    sourcePaths.map(async (p) => [p, hash(await readFile(join(repo, p)))]),
  ),
);
const server = await preview({
    root: game,
    logLevel: "silent",
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  }),
  port = server.httpServer.address().port;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const report = {
  scope:
    "Native Chromium PC/Pixel7-emulated UI and AX data; no realphone/screenreader/gamepad/G1/artapproval claim.",
  sources,
  indexSha256: hash(await readFile(join(game, "dist/index.html"))),
  audioJsonSha256: hash(await readFile(join(game, "dist/data/audio.json"))),
  cases: [],
  status: "NEEDS WORK",
};
async function openPage(mode, options = {}) {
  const context = await browser.newContext(
    mode === "touch"
      ? devices["Pixel 7 landscape"]
      : { viewport: { width: 960, height: 576 } },
  );
  await context.addInitScript({
    path: join(here, "reviewer-audio-ui-probe-init.js"),
  });
  if (options.failStorage)
    await context.addInitScript(() => {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === "cv.audio")
          throw new DOMException(
            "Independent review write-failure fixture",
            "QuotaExceededError",
          );
        return set.call(this, key, value);
      };
    });
  const page = await context.newPage();
  let resolvePreviewClose;
  await page.exposeBinding(
    "__reviewLongPreviewStarted",
    async (_source, entry) => {
      await page.keyboard.press("Escape");
      resolvePreviewClose?.(entry);
    },
  );
  const closeNextLongPreview = () =>
    new Promise((resolve) => {
      resolvePreviewClose = resolve;
    });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  if (options.customSteps) {
    const custom = structuredClone(raw);
    custom.mix.sliderStep = 1 / options.customSteps;
    await page.route("**/data/audio.json", (r) =>
      r.fulfill({
        contentType: "application/json",
        body: JSON.stringify(custom),
      }),
    );
  }
  await page.goto(
    `http://127.0.0.1:${port}/?arena=thorna&debug=1${mode === "touch" ? "&q=low" : ""}`,
  );
  await page.waitForFunction(() => window.cv3d?.().phase === "ready");
  const cdp = await context.newCDPSession(page),
    dialog = page.locator("#audio-dialog"),
    activate = (l) => (mode === "touch" ? l.tap() : l.click());
  const snap = () => page.evaluate(() => window.cv3d());
  const ax = async (selector) => {
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", {
      nodeId: root.nodeId,
      selector,
    });
    const { nodes } = await cdp.send("Accessibility.getPartialAXTree", {
      nodeId,
      fetchRelatives: false,
    });
    return nodes.find((n) => !n.ignored);
  };
  const rawTap = async (locator) => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    assert.ok(box);
    if (mode === "touch") {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [
          { id: 4, x: box.x + box.width / 2, y: box.y + box.height / 2 },
        ],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  const open = async () => {
    await activate(page.locator("#audio-open"));
    assert.equal(await dialog.evaluate((d) => d.open), true);
  };
  const level = async (bus) =>
    Number(await page.locator("#volume-" + bus).inputValue());
  const stepper = (bus, direction) =>
    dialog.locator(
      `.audio-level:has(#volume-${bus}) [data-audio-step="${direction}"]`,
    );
  return {
    context,
    page,
    errors,
    cdp,
    dialog,
    activate,
    snap,
    ax,
    rawTap,
    open,
    level,
    stepper,
    closeNextLongPreview,
  };
}
try {
  if (process.env.REVIEW_REUSE_REPORT) {
    const prior = JSON.parse(await readFile(process.env.REVIEW_REUSE_REPORT));
    assert.deepEqual(prior.sources, sources, "Reusedcase sourcehashesmismatch");
    assert.equal(prior.indexSha256, report.indexSha256);
    report.cases.push(...prior.cases.filter((c) => c.status === "PASS"));
    report.reusedPassingCaseEvidence = process.env.REVIEW_REUSE_REPORT;
  }
  for (const mode of process.env.REVIEW_MODES?.split(",") ?? ["pc", "touch"]) {
    const t = await openPage(mode),
      {
        context,
        page,
        errors,
        dialog,
        activate,
        snap,
        ax,
        rawTap,
        open,
        level,
        stepper,
        closeNextLongPreview,
      } = t;
    const result = { mode, status: "NEEDS WORK", checks: [] };
    report.cases.push(result);
    try {
      const initial = await snap();
      await open();
      assert.equal((await snap()).phase, "ready");
      const viewport = await page.evaluate(() => ({
          width: innerWidth,
          height: innerHeight,
        })),
        box = await dialog.boundingBox();
      assert.ok(
        box.x >= -1 &&
          box.y >= -1 &&
          box.x + box.width <= viewport.width + 1 &&
          box.y + box.height <= viewport.height + 1,
      );
      const visited = new Set(),
        focusRecords = [];
      for (let n = 0; n < 23; n++) {
        const focused = await page.evaluate(() => {
          const e = document.activeElement,
            d = document.querySelector("#audio-dialog");
          if (!d.contains(e)) return { outside: e.tagName };
          const target = e.matches("input[type=checkbox]")
              ? e.closest("label")
              : e,
            b = target.getBoundingClientRect(),
            r = d.getBoundingClientRect(),
            header = d.querySelector(".audio-header").getBoundingClientRect();
          return {
            key: e.id || e.getAttribute("aria-label") || e.textContent.trim(),
            tag: e.tagName,
            type: e.type,
            width: b.width,
            height: b.height,
            top: b.top,
            bottom: b.bottom,
            left: b.left,
            right: b.right,
            dialog: r.toJSON(),
            headerBottom: header.bottom,
            font: Number.parseFloat(getComputedStyle(target).fontSize),
          };
        });
        if (focused.outside) {
          assert.equal(
            focused.outside,
            "BODY",
            "Focus escaped to another page control",
          );
        } else {
          if (["BUTTON", "INPUT"].includes(focused.tag))
            visited.add(focused.key);
          focusRecords.push(focused);
          assert.ok(
            focused.width >= 47.5 && focused.height >= 47.5,
            JSON.stringify(focused),
          );
          assert.ok(
            focused.left >= focused.dialog.x - 1 &&
              focused.right <= focused.dialog.right + 1,
          );
          assert.ok(
            focused.top >= focused.dialog.y - 1 &&
              focused.bottom <= focused.dialog.bottom + 1,
            JSON.stringify(focused),
          );
        }
        await page.keyboard.press("Tab");
      }
      result.focusRecords = focusRecords;
      assert.equal(
        visited.size,
        17,
        "All 17 required native-dialog controls reachable by Tab (native modal scroll-focus stops excluded)",
      );
      const forward = await page.evaluate(
        () => document.activeElement.outerHTML,
      );
      await page.keyboard.press("Shift+Tab");
      assert.ok(
        await page.evaluate(() =>
          document
            .querySelector("#audio-dialog")
            .contains(document.activeElement),
        ),
      );
      await page.keyboard.press("Tab");
      assert.equal(
        await page.evaluate(() => document.activeElement.outerHTML),
        forward,
      );
      result.focusRecords = focusRecords;
      result.checks.push(
        "Tab reaches17controls, ShiftTab reverses, touch targets>=48CSSpx",
      );
      const fonts = await dialog.evaluate((d) =>
        [...d.querySelectorAll("label,output,button,p,h2")]
          .map((e) => {
            const b = e.getBoundingClientRect();
            return {
              text: e.textContent.trim(),
              font: Number.parseFloat(getComputedStyle(e).fontSize),
              width: b.width,
              height: b.height,
            };
          })
          .filter((e) => e.text && e.width > 2 && e.height > 2),
      );
      assert.ok(
        fonts.every((e) => e.font >= 15.99),
        JSON.stringify(fonts),
      );
      result.fonts = fonts;
      for (const bus of ["master", "music", "sfx", "alert", "ui"]) {
        const slider = page.locator("#volume-" + bus);
        await slider.focus();
        await page.keyboard.press("Home");
        assert.equal(await level(bus), 0);
        await rawTap(stepper(bus, "-1"));
        assert.equal(await level(bus), 0);
        await rawTap(stepper(bus, "1"));
        assert.equal(await level(bus), 1);
        assert.ok(
          (await page.locator("#audio-level-feedback").textContent()).endsWith(
            `1 trên ${steps}`,
          ),
        );
        assert.equal(
          await page.locator("#audio-level-feedback").getAttribute("role"),
          "status",
        );
        assert.equal(
          await page.locator("#audio-level-feedback").getAttribute("aria-live"),
          "polite",
        );
        await rawTap(stepper(bus, "-1"));
        assert.equal(await level(bus), 0);
        await slider.focus();
        await page.keyboard.press("End");
        assert.equal(await level(bus), steps);
        await rawTap(stepper(bus, "1"));
        assert.equal(await level(bus), steps);
      }
      result.checks.push(
        "all5 +/-controls step1 and clampat0/configuredmax usingrealpointerinput",
      );
      const master = page.locator("#volume-master");
      await master.focus();
      await page.keyboard.press("Home");
      await page.keyboard.press("ArrowRight");
      assert.equal(await level("master"), 1);
      await page.keyboard.press("ArrowRight");
      assert.equal(await level("master"), 2);
      assert.equal(
        await master.getAttribute("aria-valuetext"),
        `2 trên ${steps}`,
      );
      assert.equal(
        await dialog.locator("output[for=volume-master]").textContent(),
        `2 / ${steps}`,
      );
      const sliderAX = await ax("#volume-master");
      assert.equal(sliderAX.role.value, "slider");
      assert.equal(Number(sliderAX.value.value), 2);
      assert.equal(
        sliderAX.properties.find((p) => p.name === "valuemin").value.value,
        0,
      );
      assert.equal(
        sliderAX.properties.find((p) => p.name === "valuemax").value.value,
        steps,
      );
      result.sliderAX = sliderAX;
      result.checks.push(
        "nativearrow increments1; AX numericcurrent/min/max and authoredDOMvaluetext/readout agree",
      );
      for (const [bus, value] of Object.entries({
        master: 5,
        music: 4,
        sfx: 3,
        alert: 2,
        ui: 1,
      })) {
        await page.locator("#volume-" + bus).focus();
        await page.keyboard.press("Home");
        for (let i = 0; i < value; i++) await page.keyboard.press("ArrowRight");
      }
      const levels = await dialog
        .locator("input[data-audio-bus]")
        .evaluateAll((es) => es.map((e) => e.value));
      const quickLabel = await page
        .locator("#audio-quick")
        .getAttribute("aria-label");
      await activate(dialog.locator(".audio-mute"));
      assert.equal(await page.locator("#audio-muted").isChecked(), true);
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-pressed"),
        "true",
      );
      assert.deepEqual(
        await dialog
          .locator("input[data-audio-bus]")
          .evaluateAll((es) => es.map((e) => e.value)),
        levels,
      );
      await activate(dialog.locator(".audio-mute"));
      assert.equal(await page.locator("#audio-muted").isChecked(), false);
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-pressed"),
        "false",
      );
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-label"),
        quickLabel,
      );
      assert.deepEqual(
        await dialog
          .locator("input[data-audio-bus]")
          .evaluateAll((es) => es.map((e) => e.value)),
        levels,
      );
      result.checks.push(
        "mute/unmute preservesallsliderlevels and synchronizescheckbox/pressed/label",
      );
      await master.focus();
      await page.keyboard.press("End");
      await page.locator("#volume-alert").focus();
      await page.keyboard.press("Home");
      const closing = closeNextLongPreview();
      await page.evaluate(() => (window.__closeOnNextLongPreview = true));
      await page.keyboard.press("End");
      const sample = await closing;
      assert.ok(
        sample.duration > 0.2 && sample.active,
        "Actual long bossalertpreview was active at source-start observation",
      );
      await page.waitForFunction(
        () => !document.querySelector("#audio-dialog").open,
      );
      await page.waitForFunction(
        (id) =>
          window.__uiAudioProbe.stats().sources.find((s) => s.id === id).stops >
          0,
        sample.id,
        { timeout: 1500 },
      );
      const afterClose = await page.evaluate(() =>
        window.__uiAudioProbe.stats(),
      );
      assert.ok(
        afterClose.sources.find((s) => s.id === sample.id).stops > 0,
        "Esc close stopped actual preview",
      );
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "audio-open",
      );
      assert.equal((await snap()).phase, "ready");
      result.previewStop = {
        before: sample,
        after: afterClose.sources.find((s) => s.id === sample.id),
      };
      result.checks.push(
        "Esccloses/restoresopenfocus/stopsactualpreview; readyphaseunchanged",
      );
      await open();
      await activate(dialog.locator("button[type=submit]").first());
      await page.waitForFunction(
        () => !document.querySelector("#audio-dialog").open,
      );
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "audio-open",
      );
      assert.equal((await snap()).phase, "ready");
      await activate(page.locator("#proceed"));
      await page.waitForFunction(() => window.cv3d().phase === "playing");
      await activate(page.locator("#pause"));
      await page.waitForFunction(() => window.cv3d().phase === "paused");
      const paused = (await snap()).elapsed;
      await open();
      await page.waitForTimeout(150);
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => !document.querySelector("#audio-dialog").open,
      );
      assert.equal((await snap()).phase, "paused");
      assert.equal((await snap()).elapsed, paused);
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "audio-open",
      );
      result.checks.push(
        "closebuttonfocusrestore; open/closefrompausekeepsphaseandphysicselapsedunchanged",
      );
      await open();
      await dialog.evaluate((d) => (d.scrollTop = 0));
      await page.screenshot({ path: join(out, mode + "-audio-top.png") });
      await dialog.evaluate((d) => (d.scrollTop = d.scrollHeight));
      await page.screenshot({ path: join(out, mode + "-audio-bottom.png") });
      await writeFile(
        join(out, mode + "-dialog-ax.yml"),
        await dialog.ariaSnapshot(),
      );
      assert.deepEqual(errors, []);
      result.status = "PASS";
      result.errors = errors;
      console.log("UI PASS", mode);
    } catch (error) {
      result.failure = String(error);
      await writeFile(
        join(out, mode + "-failure-audio.json"),
        JSON.stringify(
          await page.evaluate(() => window.__uiAudioProbe.stats()),
          null,
          2,
        ),
      );
      await page
        .screenshot({ path: join(out, mode + "-failure.png") })
        .catch(() => {});
      throw error;
    } finally {
      await context.close();
    }
  }
  {
    const t = await openPage("pc", { customSteps: 20 }),
      { context, page, dialog, open, level, stepper, rawTap, ax } = t;
    try {
      await open();
      assert.deepEqual(
        await dialog
          .locator("input[data-audio-bus]")
          .evaluateAll((es) => es.map((e) => e.max)),
        ["20", "20", "20", "20", "20"],
      );
      await page.locator("#volume-master").focus();
      await page.keyboard.press("Home");
      await rawTap(stepper("master", "1"));
      assert.equal(await level("master"), 1);
      assert.equal(
        await page.locator("#volume-master").getAttribute("aria-valuetext"),
        "1 trên 20",
      );
      await page.locator("#volume-master").focus();
      await page.keyboard.press("End");
      await rawTap(stepper("master", "1"));
      assert.equal(await level("master"), 20);
      await rawTap(stepper("music", "1"));
      assert.equal(await level("music"), 15);
      const stored = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("cv.audio")),
      );
      assert.equal(stored.music, 0.75);
      const range = await ax("#volume-music");
      assert.equal(Number(range.value.value), 15);
      assert.equal(
        range.properties.find((p) => p.name === "valuemax").value.value,
        20,
      );
      report.cases.push({
        case: "syntheticvalid20-stepconfig",
        status: "PASS",
        storedMusic: stored.music,
        ax: range,
      });
      assert.deepEqual(t.errors, []);
      console.log("UI PASS custom20");
    } finally {
      await context.close();
    }
  }
  {
    const t = await openPage("touch", { failStorage: true }),
      { context, page, dialog, open, level, stepper, rawTap } = t;
    try {
      await open();
      await page.locator("#volume-master").focus();
      await page.keyboard.press("Home");
      await rawTap(stepper("master", "1"));
      assert.equal(await level("master"), 1);
      const warning = page.locator("#audio-storage-status");
      assert.equal(await warning.isVisible(), true);
      assert.equal(await warning.getAttribute("role"), "status");
      assert.equal(await warning.getAttribute("aria-live"), "polite");
      assert.equal(await warning.getAttribute("aria-atomic"), "true");
      const probe = await page.evaluate(() => window.__uiAudioProbe.stats());
      assert.ok(
        probe.targets.some((t) => t.master && Math.abs(t.value - 0.01) < 1e-9),
        "Mastergain target appliedinmemory despite write failure",
      );
      await warning.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(out, "touch-storage-warning.png") });
      await writeFile(
        join(out, "storage-warning-ax.yml"),
        await dialog.ariaSnapshot(),
      );
      report.cases.push({
        case: "syntheticcv.audio-writefailure",
        status: "PASS",
        warning: await warning.textContent(),
        actualMasterGainTargets: probe.targets.filter((t) => t.master),
      });
      assert.deepEqual(t.errors, []);
      console.log("UI PASS storagefailure");
    } finally {
      await context.close();
    }
  }
  const after = Object.fromEntries(
    await Promise.all(
      sourcePaths.map(async (p) => [p, hash(await readFile(join(repo, p)))]),
    ),
  );
  assert.deepEqual(after, sources, "Source changedduringUI review");
  report.status = "PASS";
} catch (error) {
  report.failure = String(error);
  throw error;
} finally {
  await browser.close();
  server.httpServer.closeAllConnections();
  await new Promise((r) => server.httpServer.close(r));
  await writeFile(
    join(out, "reviewer-ui-report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
}
