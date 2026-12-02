// Portable, scoped browser regression. Run after npm ci + npm run build in game/.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const game = join(repo, "game");
const require = createRequire(join(game, "package.json"));
const { preview } = require("vite");
const { chromium, devices } = require("playwright");
const args = process.argv.slice(2);
let out = join(game, ".prototype3d-playtests/audio-access");
if (args.length) {
  assert.equal(args.shift(), "--out");
  assert.equal(args.length, 1);
  out = resolve(args.shift());
}
await mkdir(out, { recursive: true });
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const sourceFiles = [
  "game/index.html",
  "game/src/prototype3d/audio-panel.ts",
  "game/src/prototype3d/style.css",
];
const sourceHashes = async () =>
  Object.fromEntries(
    await Promise.all(
      sourceFiles.map(async (name) => [
        name,
        digest(await readFile(join(repo, name))),
      ]),
    ),
  );
const build = await readFile(join(game, "dist/index.html"));
const report = {
  status: "NEEDS WORK",
  commit: execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: repo,
    encoding: "utf8",
  }).trim(),
  scope:
    "Native dialog, actual keyboard/touch input, AX tree, settings persistence/failure and layout. No real-screenreader, device, gamepad, iOS or listening-approval claim.",
  sources: await sourceHashes(),
  indexSha256: digest(build),
  startedAt: new Date().toISOString(),
  cases: [],
};
const fixture = JSON.parse(
  await readFile(join(repo, "03-Data/audio.json"), "utf8"),
);
fixture.mix.sliderStep = 0.2;
for (const [bus, value] of Object.entries({
  master: 1,
  music: 0.6,
  sfx: 0.8,
  alert: 1,
  ui: 0.8,
}))
  fixture.buses[bus].default = value;
const scenarios = [
  { id: "pc", input: "pc" },
  { id: "pixel7-visible", input: "touch" },
  {
    id: "pixel7-fullscreen",
    input: "touch",
    viewport: { width: 915, height: 412 },
  },
  { id: "storage-blocked", input: "pc", blockWrites: true },
  { id: "five-steps-fixture", input: "pc", fixture: true },
];
const server = await preview({
  root: game,
  logLevel: "silent",
  preview: { host: "127.0.0.1", port: 0, strictPort: true },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
try {
  for (const scenario of scenarios) {
    const result = {
      ...scenario,
      status: "NEEDS WORK",
      checks: [],
      errors: [],
      screenshots: [],
    };
    report.cases.push(result);
    const options =
      scenario.input === "touch"
        ? {
            ...devices["Pixel 7 landscape"],
            ...(scenario.viewport ? { viewport: scenario.viewport } : {}),
          }
        : { viewport: { width: 960, height: 576 } };
    const context = await browser.newContext(options);
    await context.addInitScript(
      ({ blockWrites }) => {
        const audit = (window.__cvAudioAccessAudit = {
          blockWrites,
          gains: [],
          targets: [],
        });
        const setItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (key === "cv.audio" && audit.blockWrites)
            throw new DOMException(
              "Storage blocked by QA fixture",
              "QuotaExceededError",
            );
          return setItem.call(this, key, value);
        };
        const createGain = AudioContext.prototype.createGain;
        AudioContext.prototype.createGain = function (...args) {
          const gain = createGain.apply(this, args);
          audit.gains.push(gain);
          return gain;
        };
        const target = AudioParam.prototype.setTargetAtTime;
        AudioParam.prototype.setTargetAtTime = function (value, ...args) {
          audit.targets.push({ parameter: this, value });
          return target.call(this, value, ...args);
        };
      },
      { blockWrites: Boolean(scenario.blockWrites) },
    );
    if (scenario.fixture)
      await context.route("**/data/audio.json", (route) =>
        route.fulfill({ json: fixture }),
      );
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", (error) =>
      result.errors.push(`JavaScript: ${error.message}`),
    );
    page.on("console", (message) => {
      if (message.type() === "error")
        result.errors.push(`Console: ${message.text()}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 400)
        result.errors.push(`HTTP ${response.status()}: ${response.url()}`);
    });
    const cdp = await context.newCDPSession(page);
    const activate = (locator) =>
      scenario.input === "touch" ? locator.tap() : locator.click();
    const ax = async (selector) => {
      const { root } = await cdp.send("DOM.getDocument");
      const { nodeId } = await cdp.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector,
      });
      assert.ok(nodeId, `No DOM node for ${selector}`);
      const { nodes } = await cdp.send("Accessibility.getPartialAXTree", {
        nodeId,
        fetchRelatives: false,
      });
      return nodes[0];
    };
    const photo = async (name) => {
      const file = `${scenario.id}-${name}.png`;
      await page.screenshot({ path: join(out, file) });
      result.screenshots.push(file);
    };
    const assertLevel = async (bus, level, steps) => {
      const slider = page.locator(`#volume-${bus}`);
      assert.equal(Number(await slider.inputValue()), level);
      assert.equal(
        await slider.getAttribute("aria-valuetext"),
        `${level} trên ${steps}`,
      );
      assert.equal(
        await page.locator(`output[for="volume-${bus}"]`).textContent(),
        `${level} / ${steps}`,
      );
      const accessible = await ax(`#volume-${bus}`);
      assert.equal(accessible.role.value, "slider");
      assert.equal(accessible.value.value, level);
      assert.equal(
        accessible.properties.find((p) => p.name === "valuemin")?.value.value,
        0,
      );
      assert.equal(
        accessible.properties.find((p) => p.name === "valuemax")?.value.value,
        steps,
      );
      // Some Chromium builds report the native numeric text in CDP even though
      // authored aria-valuetext is present. Record both; do not infer AT speech.
      const nativeText = accessible.properties.find(
        (p) => p.name === "valuetext",
      )?.value.value;
      assert.ok([String(level), `${level} trên ${steps}`].includes(nativeText));
      return accessible;
    };
    const layout = async () => {
      const metrics = await page.evaluate(() => {
        const dialog = document.getElementById("audio-dialog");
        const r = dialog.getBoundingClientRect();
        const targets = [
          ...dialog.querySelectorAll(
            ".audio-stepper button, input[type=range], .audio-mute, .audio-header button",
          ),
        ].map((element) => {
          const b = element.getBoundingClientRect();
          return {
            name:
              element.getAttribute("aria-label") ||
              element.id ||
              element.textContent.trim(),
            x: b.x,
            y: b.y,
            width: b.width,
            height: b.height,
            font: Number.parseFloat(getComputedStyle(element).fontSize),
          };
        });
        const fonts = [
          ...dialog.querySelectorAll(
            "label, output, .audio-help, #audio-storage-status",
          ),
        ]
          .filter((e) => !e.hidden)
          .map((e) => ({
            text: e.textContent,
            size: Number.parseFloat(getComputedStyle(e).fontSize),
          }));
        return {
          viewport: [innerWidth, innerHeight],
          dpr: devicePixelRatio,
          dialog: {
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            clientWidth: dialog.clientWidth,
            scrollWidth: dialog.scrollWidth,
            scrollHeight: dialog.scrollHeight,
            clientHeight: dialog.clientHeight,
          },
          pageWidth: document.documentElement.scrollWidth,
          targets,
          fonts,
        };
      });
      assert.ok(
        metrics.dialog.y >= 0 &&
          metrics.dialog.y + metrics.dialog.height <= metrics.viewport[1] + 1,
      );
      assert.ok(
        metrics.dialog.scrollWidth <= metrics.dialog.clientWidth + 1,
        "Dialog has horizontal overflow",
      );
      assert.ok(
        metrics.pageWidth <= metrics.viewport[0],
        "Page has horizontal overflow",
      );
      for (const target of metrics.targets) {
        assert.ok(
          target.width >= 48 && target.height >= 48,
          `${target.name}: target smaller than 48px`,
        );
        assert.ok(
          target.x >= metrics.dialog.x - 1 &&
            target.x + target.width <=
              metrics.dialog.x + metrics.dialog.width + 1,
          `${target.name}: horizontal clipping`,
        );
      }
      for (const font of metrics.fonts)
        assert.ok(font.size >= 16, `${font.text}: font below 16px`);
      return metrics;
    };
    try {
      await page.goto(
        `http://127.0.0.1:${server.httpServer.address().port}/?debug=1`,
      );
      await page.waitForFunction(() => window.cv3d?.().phase === "ready");
      await activate(page.locator("#audio-open"));
      assert.equal(
        await page.locator("#audio-dialog").evaluate((e) => e.open),
        true,
      );
      assert.equal(
        await page.evaluate(() => document.activeElement.textContent),
        "Đóng",
      );
      const steps = Number(
        await page.locator("#volume-master").getAttribute("max"),
      );
      assert.equal(steps, scenario.fixture ? 5 : 10);
      assert.equal(await page.locator("[data-audio-step]").count(), 10);
      result.layoutTop = await layout();
      await photo("top");
      const masterMinus = page.getByRole("button", {
        name: "Giảm âm lượng Tổng",
        exact: true,
      });
      const masterPlus = page.getByRole("button", {
        name: "Tăng âm lượng Tổng",
        exact: true,
      });
      await activate(masterMinus);
      await assertLevel("master", steps - 1, steps);
      assert.equal(
        await page.locator("#audio-level-feedback").textContent(),
        `Tổng: ${steps - 1} trên ${steps}`,
      );
      if (scenario.blockWrites) {
        assert.equal(
          await page.locator("#audio-storage-status").isVisible(),
          true,
        );
        const warning = await ax("#audio-storage-status");
        assert.equal(warning.role.value, "status");
        assert.equal(
          warning.properties.find((p) => p.name === "live")?.value.value,
          "polite",
        );
        assert.equal(
          warning.properties.find((p) => p.name === "atomic")?.value.value,
          true,
        );
        assert.match(
          await page.locator("#audio-storage-status").textContent(),
          /Không thể lưu/,
        );
        assert.equal(
          await page.evaluate(() => localStorage.getItem("cv.audio")),
          null,
        );
        const applied = await page.evaluate(() => {
          const a = window.__cvAudioAccessAudit;
          return a.targets
            .filter((call) => call.parameter === a.gains[0].gain)
            .map((call) => call.value);
        });
        assert.ok(
          applied.some((value) => Math.abs(value - 0.81) < 1e-9),
          "Master settings did not reach real Web Audio gain despite storage failure",
        );
        result.storageFailure = { warning, appliedMasterTargets: applied };
        await page.locator("#audio-storage-status").scrollIntoViewIfNeeded();
        await photo("storage-warning");
        await page.evaluate(
          () => (window.__cvAudioAccessAudit.blockWrites = false),
        );
        await activate(masterMinus);
        assert.equal(
          await page.locator("#audio-storage-status").isVisible(),
          false,
        );
        assert.equal(
          await page.evaluate(
            () => JSON.parse(localStorage.getItem("cv.audio")).master,
          ),
          (steps - 2) / steps,
        );
        result.checks.push(
          "Blocked storage announces polite failure; actual Web Audio settings still apply; real save recovery clears warning",
        );
      }
      for (let i = 0; i < steps; i++)
        if ((await masterMinus.getAttribute("aria-disabled")) !== "true")
          await activate(masterMinus);
      await assertLevel("master", 0, steps);
      await masterMinus.click({ force: true });
      await assertLevel("master", 0, steps);
      assert.equal(
        await masterMinus.evaluate((e) => document.activeElement === e),
        true,
      );
      for (let i = 0; i < steps; i++) await activate(masterPlus);
      await assertLevel("master", steps, steps);
      await masterPlus.click({ force: true });
      await assertLevel("master", steps, steps);
      result.checks.push(
        "Non-drag +/- uses configured steps, clamps zero/max and retains boundary focus",
      );
      const music = page.locator("#volume-music");
      const originalMusic = Number(await music.inputValue());
      await music.press("ArrowLeft");
      await assertLevel("music", originalMusic - 1, steps);
      await music.press("ArrowRight");
      await assertLevel("music", originalMusic, steps);
      const musicMinus = page.getByRole("button", {
        name: "Giảm âm lượng Nhạc",
        exact: true,
      });
      const musicPlus = page.getByRole("button", {
        name: "Tăng âm lượng Nhạc",
        exact: true,
      });
      await musicMinus.focus();
      await page.keyboard.press("Enter");
      await assertLevel("music", originalMusic - 1, steps);
      await musicPlus.focus();
      await page.keyboard.press("Space");
      await assertLevel("music", originalMusic, steps);
      result.checks.push(
        "Native slider arrows and keyboard Enter/Space on +/- update visible/AX values",
      );
      for (const [bus, label] of [
        ["sfx", "Hiệu ứng"],
        ["alert", "Cảnh báo đòn boss"],
        ["ui", "Giao diện"],
      ]) {
        const initialLevel = Number(
          await page.locator(`#volume-${bus}`).inputValue(),
        );
        await activate(
          page.getByRole("button", {
            name: `Giảm âm lượng ${label}`,
            exact: true,
          }),
        );
        await assertLevel(bus, initialLevel - 1, steps);
        await activate(
          page.getByRole("button", {
            name: `Tăng âm lượng ${label}`,
            exact: true,
          }),
        );
        await assertLevel(bus, initialLevel, steps);
      }
      result.checks.push("All five bus stepper pairs update their own values");
      const names = await page
        .locator("#audio-dialog button, #audio-dialog input")
        .evaluateAll((elements) =>
          elements.map(
            (e) => e.id || e.getAttribute("aria-label") || e.textContent.trim(),
          ),
        );
      const seen = new Set();
      const chromeTransitions = [];
      for (let i = 0; i < 2 * (names.length + 1); i++) {
        await page.keyboard.press("Tab");
        const focus = await page.evaluate(() => {
          const e = document.activeElement;
          return {
            name: e.id || e.getAttribute("aria-label") || e.textContent.trim(),
            inside: document.getElementById("audio-dialog").contains(e),
            body: e === document.body,
            documentFocused: document.hasFocus(),
          };
        });
        assert.ok(
          focus.inside || focus.body,
          "Tab reached an underlying page control",
        );
        if (focus.inside) seen.add(focus.name);
        else chromeTransitions.push(focus);
      }
      for (const name of names)
        assert.ok(seen.has(name), `Tab never reached ${name}`);
      result.tabNavigation = { seen: [...seen], chromeTransitions };
      await page
        .locator("#audio-dialog")
        .evaluate((e) => e.scrollTo(0, e.scrollHeight));
      const closeBox = await page.locator(".audio-header button").boundingBox();
      assert.ok(
        closeBox.y >= 0 &&
          closeBox.y + closeBox.height <= page.viewportSize().height,
      );
      result.layoutBottom = await layout();
      await photo("bottom");
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => !document.getElementById("audio-dialog").open,
      );
      assert.equal(await page.evaluate(() => window.cv3d().phase), "ready");
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "audio-open",
      );
      await activate(page.locator("#proceed"));
      await page.waitForFunction(() => window.cv3d().phase === "playing");
      await page.keyboard.press("p");
      await page.waitForFunction(() => window.cv3d().phase === "paused");
      await activate(page.locator("#audio-open"));
      const paused = await page.evaluate(() => window.cv3d().elapsed);
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => !document.getElementById("audio-dialog").open,
      );
      assert.equal(await page.evaluate(() => window.cv3d().phase), "paused");
      assert.equal(await page.evaluate(() => window.cv3d().elapsed), paused);
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "audio-open",
      );
      await activate(page.locator("#audio-quick"));
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-label"),
        "Tắt tiếng",
      );
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(
        (await page.locator("#audio-quick").textContent()).trim(),
        "Âm thanh: Tắt",
      );
      await activate(page.locator("#audio-open"));
      assert.equal(await page.locator("#audio-muted").isChecked(), true);
      await page.keyboard.press("Escape");
      await activate(page.locator("#audio-quick"));
      assert.equal(
        await page.locator("#audio-quick").getAttribute("aria-pressed"),
        "false",
      );
      result.checks.push(
        "Native modal navigation, Escape/focus restore preserve ready/paused; static mute toggle stays consistent",
      );
      const savedMusic = await page.evaluate(
        () => JSON.parse(localStorage.getItem("cv.audio")).music,
      );
      await page.reload();
      await page.waitForFunction(() => window.cv3d?.().phase === "ready");
      await activate(page.locator("#audio-open"));
      await assertLevel("music", Math.round(savedMusic * steps), steps);
      result.checks.push("Successful settings persist after reload");
      const tree = await cdp.send("Accessibility.getFullAXTree");
      result.axControls = tree.nodes
        .filter(
          (node) =>
            ["slider", "checkbox", "button", "dialog", "status"].includes(
              node.role?.value,
            ) && !node.ignored,
        )
        .map((node) => ({
          role: node.role.value,
          name: node.name?.value,
          value: node.value?.value,
          properties: node.properties,
        }));
      assert.deepEqual(result.errors, []);
      result.status = "PASS";
      console.log(`PASS ${scenario.id}`);
    } catch (error) {
      result.failure = String(error);
      process.exitCode = 1;
      console.error(`${scenario.id}: ${error}`);
      await page
        .screenshot({ path: join(out, `${scenario.id}-failure.png`) })
        .catch(() => {});
    } finally {
      await context.close();
    }
  }
  assert.deepEqual(
    await sourceHashes(),
    report.sources,
    "Audio-panel source changed during run",
  );
  assert.equal(
    digest(await readFile(join(game, "dist/index.html"))),
    report.indexSha256,
    "Build changed during run",
  );
  if (report.cases.every((test) => test.status === "PASS"))
    report.status = "PASS";
} catch (error) {
  report.failure = String(error);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.httpServer.closeAllConnections();
  await new Promise((done) => server.httpServer.close(done));
  report.finishedAt = new Date().toISOString();
  await writeFile(
    join(out, "report.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  console.log(
    `${report.status}: ${report.cases.filter((test) => test.status === "PASS").length}/${report.cases.length}; ${out}`,
  );
}
