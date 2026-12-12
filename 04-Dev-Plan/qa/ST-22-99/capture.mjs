import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
const [repo, asset, out, bpyFile] = process.argv.slice(2);
const { chromium } = await import(
  pathToFileURL(path.join(repo, "game/node_modules/playwright/index.mjs")).href
);
const here = path.dirname(new URL(import.meta.url).pathname);
if (fs.existsSync(out)) throw Error("Output must be absent");
fs.mkdirSync(out, { recursive: true });
const errors = [];
const ref = path.join(
  path.dirname(asset),
  "../full-animation-bundle-study/Unit-K-AllClips-SignGuard-draft.glb",
);
const sha = (p) =>
  crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const sources = { assetSha256: sha(asset), referenceSha256: sha(ref) };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://127.0.0.1");
  let file;
  if (u.pathname === "/viewer.html") file = path.join(here, "viewer.html");
  else if (u.pathname === "/asset.glb") file = asset;
  else if (u.pathname === "/reference.glb") file = ref;
  else if (u.pathname.startsWith("/engine/")) {
    const root = path.join(repo, "game/node_modules/three");
    file = path.resolve(root, u.pathname.slice("/engine/".length));
    if (!file.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
  } else {
    res.writeHead(404).end();
    return;
  }
  try {
    res.setHeader(
      "Content-Type",
      file.endsWith(".glb")
        ? "model/gltf-binary"
        : file.endsWith(".html")
          ? "text/html"
          : "application/javascript",
    );
    res.end(fs.readFileSync(file));
  } catch (e) {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: "/usr/bin/chromium",
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("http://127.0.0.1:" + server.address().port + "/viewer.html");
  await page.waitForFunction(() => window.ready === true, { timeout: 30000 });
  const frames = [];
  for (const [name, rowId] of [
    ["jump-11-27", "new-11-27"],
    ["jump-8-67", "new-8-67"],
  ]) {
    const row = JSON.parse(fs.readFileSync(bpyFile, "utf8")).rows.find(
      (r) => r.rowId === rowId,
    );
    if (!row) throw Error("Missing source capture clock");
    const metadata = await page.evaluate((p) => window.capturePose(p), {
      clipName: row.clipName,
      seconds: row.clock.actualSeconds,
    });
    await page.screenshot({ path: path.join(out, name + ".png") });
    frames.push({
      name,
      png: name + ".png",
      sha256: sha(path.join(out, name + ".png")),
      ...metadata,
    });
  }
  if (errors.length) throw Error(errors.join("\n"));
  fs.writeFileSync(
    path.join(out, "capture.json"),
    JSON.stringify(
      {
        status: "CAPTURED_ACTUAL_R170_PAIRED_SCENE_DRAFT",
        ...sources,
        sourceBpyReportSha256: sha(bpyFile),
        frames,
        pageErrors: errors,
        browser: await browser.version(),
        headless: true,
        softwareRendererRequested: true,
        artHumanG1Approval: false,
        limits:
          "Technical screenshot only; no performance/PBR/quality approval or imagebyteidentityacrossGPUs",
      },
      null,
      2,
    ) + "\n",
  );
  if (
    sha(asset) !== sources.assetSha256 ||
    sha(ref) !== sources.referenceSha256
  )
    throw Error("Source changed");
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
