import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const script = fileURLToPath(import.meta.url);
const args = process.argv.slice(2);
const mode = args[0] && !args[0].startsWith('--') ? args.shift() : 'all';
assert.ok(['pc', 'touch', 'all'].includes(mode), 'Use route [pc|touch|all] [--out directory]');
let shotDir = join(root, '.prototype3d-playtests/route');
while (args.length) {
  const flag = args.shift();
  if (flag === '--out') {
    assert.ok(args.length && !args[0].startsWith('--'), '--out requires a directory');
    shotDir = resolve(args.shift());
  } else throw new Error(`Unknown option: ${flag}`);
}
await mkdir(shotDir, { recursive: true });
if (mode === 'all') {
  const cases = [];
  for (const input of ['pc', 'touch']) {
    const folder = join(shotDir, input);
    const exitCode = await new Promise((done, reject) => {
      const child = spawn(process.execPath, [script, input, '--out', folder], { stdio: 'inherit' });
      child.on('error', reject);
      child.on('exit', (code) => done(code ?? 1));
    });
    let detail;
    try {
      detail = JSON.parse(await readFile(join(folder, 'report.json'), 'utf8'));
    } catch {
      detail = { status: 'NEEDS WORK', failure: 'Worker report missing' };
    }
    cases.push({ input, exitCode, ...detail });
  }
  const status = cases.every((test) => test.exitCode === 0 && test.status === 'PASS')
    ? 'PASS'
    : 'NEEDS WORK';
  await writeFile(
    join(shotDir, 'report.json'),
    JSON.stringify(
      {
        status,
        scope:
          'Full station route: native RAF for PC, virtual RAF for touch; functional only, not G1, FPS, device performance or human play.',
        cases,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(
    `${status}: ${cases.filter((test) => test.status === 'PASS').length}/2 full-route inputs; ${shotDir}`,
  );
  process.exit(status === 'PASS' ? 0 : 1);
}
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function paths(dir, prefix = '') {
  const all = [];
  for (const entry of await readdir(join(dir, prefix), { withFileTypes: true })) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) all.push(...(await paths(dir, name)));
    else if (entry.isFile()) all.push(name);
  }
  return all.sort();
}
async function hashes(dir, files) {
  return Object.fromEntries(
    await Promise.all(files.map(async (name) => [name, hash(await readFile(join(dir, name)))])),
  );
}
const dist = join(root, 'dist');
for (const required of [
  'index.html',
  'data/prototype3d.json',
  'data/audio.json',
  'assets/prototype3d/kai.glb',
  'assets/prototype3d/terrain-kit.glb',
]) {
  assert.ok(
    existsSync(join(dist, required)),
    `Missing build file ${required}; run npm run build before route.`,
  );
}
const distFiles = await paths(dist);
const sourceFiles = [
  'scripts/route-check.mjs',
  'package.json',
  'index.html',
  'src/prototype3d/main.ts',
  'src/prototype3d/input.ts',
  'src/logic/fixed-step.ts',
  'src/logic/prototype3d/room.ts',
  'src/logic/prototype3d/geometry.ts',
  'src/core/prototype3d-config.ts',
  '../03-Data/prototype3d.json',
];
const report = {
  status: 'NEEDS WORK',
  input: mode,
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  startedAt: new Date().toISOString(),
  timing:
    'Playwright virtual clock fastForward in <=80ms slices, each RAF runs unchanged fixed-step physics; reduced rendering cadence. Functionality only, not host performance/FPS/device latency/G1',
  checks: [],
  waypoints: [],
  errors: [],
  screenshots: [],
  sources: await hashes(root, sourceFiles),
  servedBuild: await hashes(dist, distFiles),
};

const require = createRequire(join(root, 'package.json'));
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE_PATH ?? 'playwright');
const { preview } = require('vite');
const touch = mode === 'touch';
const server = await preview({
  root,
  logLevel: 'silent',
  preview: { host: '127.0.0.1', port: 0, strictPort: true },
});
const address = server.httpServer.address();
assert.ok(address && typeof address !== 'string');
const port = address.port;
let browser;
let page;
let virtualMs = 0;
const hostStart = Date.now();
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ??
      (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  const context = await browser.newContext(
    touch ? devices['Pixel 7 landscape'] : { viewport: { width: 960, height: 576 } },
  );
  page = await context.newPage();
  const captureSession = await context.newCDPSession(page);
  if (touch) await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  report.timing = touch
    ? report.timing
    : 'Native browser RAF and real keyboard input; bounded host waits, functional regression only, not FPS/performance/G1.';
  page.setDefaultTimeout(15000);
  const errors = report.errors;
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  page.on('requestfailed', (request) =>
    errors.push(`Request: ${request.url()} ${request.failure()?.errorText}`),
  );
  page.on('console', (message) => {
    if (message.type() === 'warning' && /dự phòng|Failed to|Thiếu/.test(message.text()))
      errors.push(`Fallback: ${message.text()}`);
  });
  const snap = () => page.evaluate(() => window.cv3d?.());
  const advance = async (ms) => {
    assert.ok(Date.now() - hostStart < 360000, 'Six-minute host safety limit reached');
    assert.ok(virtualMs + ms < 180000, 'Three-minute virtual safety limit reached');
    if (touch) {
      // Touch keeps the validated controlled RAF path.
      for (let remaining = ms; remaining > 0; remaining -= 80)
        await page.clock.fastForward(Math.min(80, remaining));
    } else await page.waitForTimeout(ms);
    virtualMs += ms;
    return snap();
  };
  const until = async (predicate) => {
    for (let i = 0; i < 180; i++) {
      if (await page.evaluate(predicate)) return;
      await advance(50);
    }
    throw new Error('State condition not reached within nine virtual seconds');
  };

  const photo = async (name) => {
    const filename = `${mode}-${name}.png`;
    const before = await snap();
    if (!touch) {
      await page.screenshot({ path: join(shotDir, filename), timeout: 15000 });
      if (before?.phase === 'finished') {
        const after = await snap();
        assert.equal(after.phase, 'finished');
        assert.equal(after.elapsed, before.elapsed);
        assert.deepEqual(after.position, before.position);
        report.resultCapture =
          'Native browser RAF screenshot; finished elapsed/position verified unchanged.';
      }
      report.screenshots.push(filename);
      return;
    }
    if (before?.phase === 'finished') {
      // Chromium's desktop compositor may wait for a native RAF after the result
      // overlay changes layout. The finished phase never steps gameplay physics.
      await page.clock.resume();
      try {
        // A first compositor capture can stall after the result overlay appears.
        // Retry once with a separate screenshot task and retain the host-tool error.
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            await page.screenshot({ path: join(shotDir, filename), timeout: 3000 });
            break;
          } catch (error) {
            if (attempt === 1) throw error;
            (report.captureRetries ??= []).push({ name, attempt: 1, error: String(error) });
            await new Promise((done) => setTimeout(done, 100));
          }
        }
      } finally {
        const now = await page.evaluate(() => Date.now());
        await page.clock.pauseAt(now + 1000);
      }
      const after = await snap();
      assert.equal(after.phase, 'finished');
      assert.equal(after.elapsed, before.elapsed, 'Result capture advanced gameplay');
      assert.deepEqual(after.position, before.position);
      report.resultCapture =
        'Native RAF resumed only in finished phase for compositor; elapsed and position verified unchanged, clock paused again before retry.';
      report.screenshots.push(filename);
      return;
    }
    let timer;
    try {
      const taking = captureSession.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: false,
      });
      // Capture needs a fresh compositor frame even when the result screen is static.
      // Keep the browser clock controlled; run only 32ms through normal game RAF.
      await advance(32);
      const image = await Promise.race([
        taking,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error('CDP screenshot exceeded 20-second host limit')),
            20000,
          );
        }),
      ]);
      await writeFile(join(shotDir, filename), Buffer.from(image.data, 'base64'));
      report.screenshots.push(filename);
    } finally {
      clearTimeout(timer);
    }
  };

  const query = '?q=low&debug=1';
  await page.goto(`http://127.0.0.1:${port}/${query}`);
  await page.waitForFunction(
    () => window.cv3d?.().phase === 'ready' && window.cv3d().camera[1] > 0,
  );
  if (touch) await page.clock.pauseAt(new Date('2026-01-01T01:00:00Z'));
  const initial = await snap();
  assert.equal(initial.gray, false);
  assert.equal(initial.low, true);
  report.quality =
    'low (existing q=low option); visual quality is covered separately by short smoke';
  assert.ok(initial.camera[1] > initial.position.y);
  assert.ok(initial.camera[0] !== initial.position.x && initial.camera[2] !== initial.position.z);
  if (!touch) await photo('01-tram-phan-luc');
  const tap = async (id) => {
    const box = await page.locator(`#${id}`).boundingBox();
    assert.ok(box, `Missing #${id}`);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ id: 2, x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  };
  if (touch) await tap('proceed');
  else await page.keyboard.press('Enter');
  await until(() => window.cv3d().phase === 'playing');

  const cdp = touch ? await context.newCDPSession(page) : undefined;
  const inputStick = touch ? await page.locator('#steer').boundingBox() : undefined;
  const cx = inputStick ? inputStick.x + inputStick.width / 2 : 0;
  const cy = inputStick ? inputStick.y + inputStick.height / 2 : 0;
  const radius = inputStick ? inputStick.width * 0.342 : 0;
  const yaw = (initial.yawDeg * Math.PI) / 180;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw);
  let stickPoint;
  let keys = [];
  const gesture = (type, touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const actionPoints = {};
  if (touch)
    for (const name of ['jump', 'shoot', 'dash']) {
      const b = await page.locator(`#${name}`).boundingBox();
      assert.ok(b);
      actionPoints[name] = { id: 2, x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }

  const steer = async (dx, dz) => {
    const x = dx * cos - dz * sin;
    const forward = -dx * sin - dz * cos;
    if (touch) {
      const r = Math.hypot(x, forward);
      const wasDown = Boolean(stickPoint);
      if (r < 0.001) {
        if (wasDown) await gesture('touchEnd', []);
        stickPoint = undefined;
      } else {
        const travel = Math.min(1, r * 1.5) * radius;
        stickPoint = {
          x: cx + (x / r) * travel,
          y: cy - (forward / r) * travel,
          id: 1,
        };
        await gesture(wasDown ? 'touchMove' : 'touchStart', [stickPoint]);
      }
      return;
    }
    const next = [];
    if (Math.hypot(x, forward) > 0.001) {
      const angle = Math.round(Math.atan2(forward, x) / (Math.PI / 4)) * (Math.PI / 4);
      const lateral = Math.cos(angle),
        ahead = Math.sin(angle);
      if (lateral > 0.4) next.push('d');
      else if (lateral < -0.4) next.push('a');
      if (ahead > 0.4) next.push('w');
      else if (ahead < -0.4) next.push('s');
    }
    for (const key of keys) if (!next.includes(key)) await page.keyboard.up(key);
    for (const key of next) if (!keys.includes(key)) await page.keyboard.down(key);
    keys = next;
  };

  const action = async (name, key) => {
    if (!touch) {
      const shots = name === 'shoot' ? (await snap()).shots : 0;
      const seen = page.evaluate(
        ({ name, shots }) =>
          new Promise((resolveState) => {
            let frame;
            const timer = setTimeout(() => {
              cancelAnimationFrame(frame);
              resolveState({ timedOut: true });
            }, 2000);
            const observe = () => {
              const state = window.cv3d();
              const active =
                name === 'jump'
                  ? !state.grounded
                  : name === 'dash'
                    ? state.clip === 'Dash'
                    : state.shots > shots;
              if (active) {
                clearTimeout(timer);
                resolveState(state);
              } else frame = requestAnimationFrame(observe);
            };
            frame = requestAnimationFrame(observe);
          }),
        { name, shots },
      );
      await page.keyboard.down(key);
      const observed = await seen;
      await page.keyboard.up(key);
      assert.ok(!observed.timedOut, `${name}: no active frame observed within two native seconds`);
      return observed;
    }
    await gesture(
      'touchStart',
      stickPoint ? [stickPoint, actionPoints[name]] : [actionPoints[name]],
    );
    const observed = await advance(50);
    await gesture('touchEnd', stickPoint ? [stickPoint] : []);
    return observed;
  };

  const go = async (label, x, z, { jump = false, evidence } = {}) => {
    const start = await snap();
    let tookPhoto = false;
    let state;
    for (let step = 0; step < 230; step++) {
      state = await snap();
      if (state.finished) break;
      if (state.phase === 'paused') throw new Error(`${label}: bị tạm dừng`);
      const dx = x - state.position.x,
        dz = z - state.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 0.28 && state.grounded && (!jump || step > 2)) break;
      if (state.falls > start.falls)
        throw new Error(`${label}: rơi tại ${JSON.stringify(state.position)}`);
      if (distance < 0.24) await steer(0, 0);
      else await steer(dx, dz);
      if (step === 0 && jump) {
        const launched = await action('jump', 'Space');
        assert.equal(launched.grounded, false, `${label}: jump input did not lift Kai`);
      }
      if (evidence && !tookPhoto && !state.grounded && state.position.y > start.position.y + 0.55) {
        await photo(evidence);
        tookPhoto = true;
      }
      await advance(!jump && distance > 2 ? 150 : 50);
    }
    await steer(0, 0);
    state = await advance(180);
    if (!state.finished)
      assert.ok(
        Math.hypot(x - state.position.x, z - state.position.z) < 0.54 && state.grounded,
        `${label}: không tới (${x}, ${z}) từ ${JSON.stringify(state)}`,
      );
    report.waypoints.push({
      label,
      elapsed: state.elapsed,
      position: state.position,
      grounded: state.grounded,
      falls: state.falls,
      checkpoint: state.checkpoint,
    });
    console.log(mode, label, state.elapsed.toFixed(1), state.position);
    return state;
  };

  await go('xuất phát', 0, -6.2);
  await go('sàn lấy đà', 0, -19.65);
  await go('bục A', 1.7, -23.25, {
    jump: true,
    evidence: '02-nhay-lech-chieu-sau',
  });
  await go('mép A', 0.8, -24.63);
  await go('bục B', -1.1, -28.64, { jump: true });
  await go('mép B', -1.4, -30.6);
  await go('checkpoint 1', -2.6, -34.08, { jump: true });
  await go('hướng Arc Cannon', -2.6, -36.8);
  assert.equal((await snap()).aimingAtRelay, true);
  await action('shoot', 'j');
  await until(() => window.cv3d().relayPowered);
  report.checks.push('jump A/B, relay shot and first checkpoint');
  await photo('03-cong-da-mo');

  if (touch) await tap('pause');
  else await page.keyboard.press('p');
  assert.equal((await snap()).phase, 'paused');
  const paused = (await snap()).elapsed;
  await advance(500);
  assert.equal((await snap()).elapsed, paused);
  if (touch) await tap('proceed');
  else await page.keyboard.press('p');
  assert.equal((await snap()).phase, 'playing');
  report.checks.push('pause freezes physics and resume continues');
  await steer(-1, 0);
  await until(() => window.cv3d().falls === 1);
  await steer(0, 0);
  await until(() => {
    const s = window.cv3d();
    return s.checkpoint === 0 && s.grounded && Math.abs(s.position.z + 35.8) < 0.05;
  });
  const respawn = await snap();
  assert.equal(respawn.relayPowered, true);
  assert.ok(Math.abs(respawn.position.x + 2.6) < 0.05);
  report.respawn = respawn;
  report.checks.push('one deliberate fall, checkpoint respawn preserves relay');
  await photo('03b-checkpoint-respawn');

  await go('khúc cua đông', -2.6, -69.8);
  await go('qua khúc cua', 11.7, -70);
  await go('mép dãy trên', 11.7, -82.58);
  await go('bục C', 13, -86, { jump: true });
  await go('mép C', 12.1, -88.76);
  await go('bục D', 10.4, -92.46, { jump: true });
  await go('mép D', 9.5, -95.2);
  await go('sàn trên', 8.2, -98.59, { jump: true });
  await go('checkpoint 2', 8.2, -103);
  await steer(0, -1);
  await advance(90);
  const dashStart = await snap();
  const dashActive = await action('dash', 'Shift');
  assert.equal(dashActive.clip, 'Dash');
  await steer(0, 0);
  await until(() => window.cv3d().clip !== 'Dash');
  await advance(100);
  const dashEnd = await snap();
  assert.ok(dashEnd.position.z < dashStart.position.z - 1.5, 'Kai phải lướt dọc theo cầu');
  await go('khúc cua tây', 8.2, -124.2);
  await go('cầu cuối', -8.6, -124.2);
  await go('bến quay', -8.6, -145.8);
  await go('rẽ vòng quanh lõi', -25, -146);
  await go('cầu ngang', -25, -170);
  await go('cận đích', -3, -170);
  const end = await go('đích', -3, -201);
  assert.ok(end.elapsed > 0 && end.elapsed < 180, `Thời lượng ${end.elapsed.toFixed(2)} s`);
  assert.equal(end.finished, true);
  assert.equal(end.checkpoint, 1);
  assert.equal(end.falls, 1);
  assert.ok(end.relayPowered && end.shots > 0);
  report.finish = end;
  report.checks.push('jumps C/D/upper, second checkpoint, dash, full route reaches finish');
  await photo('04-ket-qua');
  if (touch) await tap('proceed');
  else await page.keyboard.press('Enter');
  const retry = await advance(50);
  assert.equal(retry.phase, 'playing');
  assert.deepEqual(retry.position, initial.position);
  assert.equal(retry.checkpoint, -1);
  assert.equal(retry.shots, 0);
  assert.equal(retry.falls, 0);
  assert.equal(retry.relayPowered, false);
  assert.equal(retry.finished, false);
  report.retry = retry;
  report.checks.push('retry from finish resets full route state');
  await photo('05-thu-lai');

  assert.deepEqual(errors, []);
  assert.deepEqual(
    await hashes(dist, distFiles),
    report.servedBuild,
    'Build changed during run; rerun a stable build',
  );
  const after = await hashes(root, sourceFiles);
  report.sourceFilesChangedDuringRun = sourceFiles.filter(
    (name) => after[name] !== report.sources[name],
  );
  report.status = 'PASS';
  report.requestedAdvanceMs = virtualMs;
  if (touch) report.virtualMs = virtualMs;
  report.hostDurationMs = Date.now() - hostStart;
  console.log(
    `PASS ${mode}: full route ${end.elapsed.toFixed(2)} ${touch ? 'virtual' : 'native-game'} seconds; ${end.falls} deliberate fall`,
  );
} catch (error) {
  report.failure = String(error);
  report.lastSnapshot = await page?.evaluate(() => window.cv3d?.()).catch(() => undefined);
  // The snapshot remains diagnostic evidence if compositor capture itself failed.
  process.exitCode = 1;
  console.error(error);
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await new Promise((done) => server.httpServer.close(done));
  report.finishedAt = new Date().toISOString();
  await writeFile(join(shotDir, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${report.status}: ${mode}; ${shotDir}`);
}
