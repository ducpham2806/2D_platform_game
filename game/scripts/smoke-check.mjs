// Run after npm run build. This checks real browser input, not a completed campaign or G1.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE_PATH ?? 'playwright');
const args = process.argv.slice(2);
const mode = args[0] && !args[0].startsWith('--') ? args.shift() : 'all';
assert.ok(['all', 'pc', 'touch'].includes(mode), 'Use smoke [all|pc|touch] [--out directory]');
let out = join(root, '.prototype3d-playtests/smoke');
let port = 0;
while (args.length) {
  const option = args.shift();
  if (option === '--out') {
    assert.ok(args.length, '--out needs a directory');
    out = resolve(args.shift());
  } else if (option === '--port') {
    port = Number(args.shift());
    assert.ok(Number.isInteger(port) && port >= 0 && port <= 65535, 'Invalid port');
  } else throw new Error(`Unknown option: ${option}`);
}
assert.ok(existsSync(join(root, 'dist/index.html')), 'Run npm run build before smoke.');
await mkdir(out, { recursive: true });
const build = await readFile(join(root, 'dist/index.html'));
const report = {
  status: 'NEEDS WORK',
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
  indexSha256: createHash('sha256').update(build).digest('hex'),
  stationArtifact: build
    .toString()
    .match(/name="cv-prototype3d-artifact-sha256" content="([^"]+)"/)?.[1],
  arenaArtifact: build
    .toString()
    .match(/name="cv-thorna-arena-artifact-sha256" content="([^"]+)"/)?.[1],
  startedAt: new Date().toISOString(),
  scope:
    'Short built-browser smoke: real controls, two rooms, copied Kai diagnostics, pause/retry, full-document room links and gray fallback. No full-route, teardown, human-play or device-performance claim.',
  cases: [],
};
const server = await preview({
  root,
  logLevel: 'silent',
  preview: { host: '127.0.0.1', port, strictPort: true },
});
const address = server.httpServer.address();
assert.ok(address && typeof address !== 'string');
const base = `http://127.0.0.1:${address.port}/`;
let browser;
try {
  const executablePath =
    process.env.CHROMIUM_PATH ??
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  browser = await chromium.launch({
    executablePath,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  for (const input of mode === 'all' ? ['pc', 'touch'] : [mode]) {
    for (const room of ['station', 'thorna']) {
      for (const gray of [false, true]) {
        const result = { input, room, gray, status: 'NEEDS WORK', checks: [], errors: [] };
        report.cases.push(result);
        const context = await browser.newContext(
          input === 'touch'
            ? devices['Pixel 7 landscape']
            : { viewport: { width: 960, height: 576 } },
        );
        const page = await context.newPage();
        page.setDefaultTimeout(15000);
        page.on('pageerror', (error) => result.errors.push(`JavaScript: ${error.message}`));
        page.on('console', (message) => {
          if (message.type() === 'error') result.errors.push(`Console: ${message.text()}`);
          if (message.type() === 'warning' && /dự phòng|Failed to|Thiếu/.test(message.text()))
            result.errors.push(`Unexpected fallback: ${message.text()}`);
        });
        page.on('response', (response) => {
          if (response.status() >= 400)
            result.errors.push(`HTTP ${response.status()}: ${response.url()}`);
        });
        page.on('requestfailed', (request) =>
          result.errors.push(`Request: ${request.url()} ${request.failure()?.errorText}`),
        );
        const bridgePhases = new Set();
        const checkKai = (kai) => {
          assert.ok(kai, 'Debug Kai pose must be available');
          assert.equal(typeof kai.rootVisible, 'boolean');
          assert.equal(kai.rootPosition.length, 3);
          for (const value of [...kai.rootPosition, kai.yaw]) assert.ok(Number.isFinite(value));
          assert.equal(typeof kai.shotFlash.visible, 'boolean');
          assert.ok(kai.shotFlash.remainingSeconds >= 0);
          assert.ok(kai.shotFlash.opacity >= 0 && kai.shotFlash.opacity <= 1);
          assert.ok(Number.isInteger(kai.shotFlash.previousShots));
          if (gray) {
            assert.equal(kai.mixerTime, null);
            assert.deepEqual(kai.actions, []);
          } else {
            assert.ok(Number.isFinite(kai.mixerTime));
            assert.deepEqual(kai.actions.map((action) => action.clip).sort(), [
              'Dash',
              'Fall',
              'Idle',
              'Jump',
              'Land',
              'Run',
              'Shoot',
            ]);
            for (const action of kai.actions) {
              assert.ok(Number.isFinite(action.time));
              assert.ok(Number.isFinite(action.effectiveWeight));
              for (const key of ['enabled', 'paused', 'running'])
                assert.equal(typeof action[key], 'boolean');
            }
          }
        };
        const snap = async () => {
          // Read both synchronously in one browser task so a frame cannot run between them.
          const observed = await page.evaluate(() => ({
            debug: window.cv3d(),
            hasBridge: '__OHMYGAME_PLAYTEST__' in window,
            methods: Object.keys(window.__OHMYGAME_PLAYTEST__ ?? {}),
            bridge: window.__OHMYGAME_PLAYTEST__?.snapshot() ?? null,
          }));
          assert.equal(observed.hasBridge, gray, 'OhMyGame bridge must require opt-in');
          if (gray) {
            assert.deepEqual(observed.methods, ['snapshot'], 'Only read-only snapshot is exposed');
            const { bridge, debug } = observed;
            assert.equal(bridge.phase, debug.phase);
            assert.equal(bridge.room, room === 'thorna' ? 'thorna-arena' : 'prototype-3d');
            assert.equal(bridge.gray, debug.gray);
            assert.equal(bridge.low, debug.low);
            for (const key of [
              'position',
              'facing',
              'grounded',
              'clip',
              'elapsed',
              'falls',
              'shots',
            ])
              assert.deepEqual(bridge.world[key], debug[key], `Snapshot mismatch: ${key}`);
            if (room === 'thorna') {
              assert.equal(bridge.world.arena.playerHp, debug.playerHp);
              assert.equal(bridge.world.arena.boss.hp, debug.boss.hp);
            } else assert.equal(bridge.world.route.checkpoint, debug.checkpoint);
            bridgePhases.add(bridge.phase);
          } else assert.equal(observed.bridge, null);
          checkKai(observed.debug.kaiPose);
          return observed.debug;
        };
        const until = (fn, arg) => page.waitForFunction(fn, arg);
        try {
          const query = new URLSearchParams({ debug: '1' });
          if (input === 'touch') query.set('q', 'low');
          if (room === 'thorna') query.set('arena', 'thorna');
          if (gray) {
            query.set('gray', '1');
            query.set('ohmygamePlaytest', '1');
          }
          await page.goto(`${base}?${query}`);
          await until(() => window.cv3d?.().phase === 'ready');
          const initial = await snap();
          assert.equal(initial.gray, gray);
          assert.equal(initial.low, input === 'touch');
          assert.ok(initial.camera[1] > initial.position.y);
          assert.equal(Boolean(initial.boss), room === 'thorna');
          result.initialKai = initial.kaiPose;
          const icon = await page.locator('link[rel="icon"]').getAttribute('href');
          assert.ok(icon, 'No favicon declared');
          assert.equal((await context.request.get(new URL(icon, base).href)).status(), 200);
          result.checks.push('boot, room, camera, quality, favicon');
          const isolation = await page.evaluate(() => {
            const first = window.cv3d().kaiPose;
            const before = JSON.stringify(first);
            first.rootPosition[0] = 999999;
            first.shotFlash.remainingSeconds = 999999;
            if (first.actions.length) first.actions[0].time = 999999;
            first.actions.length = 0;
            return { before, after: JSON.stringify(window.cv3d().kaiPose) };
          });
          assert.equal(isolation.after, isolation.before, 'Debug reads must be copied and pure');
          result.checks.push('same-task Kai snapshot reads do not advance or mutate actor state');
          const activate = (locator) => (input === 'touch' ? locator.tap() : locator.click());
          await activate(page.locator('#audio-open'));
          assert.equal(
            await page.locator('#audio-dialog').evaluate((element) => element.open),
            true,
          );
          await page.keyboard.press('Escape');
          await activate(page.locator('#proceed'));
          await until(() => window.cv3d().phase === 'playing');
          assert.equal((await snap()).phase, 'playing');
          const cdp = input === 'touch' ? await context.newCDPSession(page) : undefined;
          const stickBox =
            input === 'touch' ? await page.locator('#steer').boundingBox() : undefined;
          const centers = {};
          for (const name of ['jump', 'dash', 'shoot']) {
            if (input === 'touch') {
              const box = await page.locator(`#${name}`).boundingBox();
              assert.ok(box);
              centers[name] = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 2 };
            }
          }
          let stick;
          const send = (type, points) =>
            cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
          const beginMove = async () => {
            if (!cdp) return page.keyboard.down('w');
            assert.ok(stickBox);
            stick = {
              id: 1,
              x: stickBox.x + stickBox.width / 2,
              y: stickBox.y + stickBox.height * 0.18,
            };
            await send('touchStart', [stick]);
          };
          const endMove = async () => {
            if (!cdp) return page.keyboard.up('w');
            await send('touchEnd', []);
            stick = undefined;
          };
          const actionDown = async (name) => {
            if (!cdp) return page.keyboard.down({ jump: 'Space', dash: 'Shift', shoot: 'j' }[name]);
            await send('touchStart', stick ? [stick, centers[name]] : [centers[name]]);
          };
          const actionUp = async (name) => {
            if (!cdp) return page.keyboard.up({ jump: 'Space', dash: 'Shift', shoot: 'j' }[name]);
            // A touchEnd payload contains the fingers that REMAIN on the screen.
            // Keep the joystick finger alive while releasing only the action finger.
            await send('touchEnd', stick ? [stick] : []);
          };
          if (!gray) {
            const start = await snap();
            await beginMove();
            await until((p) => {
              const s = window.cv3d();
              return s.clip === 'Run' && Math.hypot(s.position.x - p.x, s.position.z - p.z) > 0.45;
            }, start.position);
            await actionDown('jump');
            await until(
              (y) => !window.cv3d().grounded && window.cv3d().position.y > y + 0.12,
              start.position.y,
            );
            await actionUp('jump');
            await endMove();
            await until(() => window.cv3d().grounded);
            assert.equal((await snap()).falls, 0);
            result.checks.push('move + jump while holding direction, land without fall');
            const shots = (await snap()).shots;
            await actionDown('shoot');
            await until((n) => window.cv3d().shots > n, shots);
            result.shot = (await snap()).kaiPose;
            await actionUp('shoot');
            const dash = await snap();
            await actionDown('dash');
            await until(
              (p) =>
                Math.hypot(window.cv3d().position.x - p.x, window.cv3d().position.z - p.z) > 0.75,
              dash.position,
            );
            await actionUp('dash');
            result.checks.push('shoot, dash');
          }
          await activate(page.locator('#pause'));
          await until(() => window.cv3d().phase === 'paused');
          const paused = await snap();
          await page.waitForTimeout(180);
          await until(() => window.cv3d().kaiPose.shotFlash.remainingSeconds === 0);
          const held = await snap();
          assert.equal(held.elapsed, paused.elapsed);
          assert.equal(held.kaiPose.mixerTime, paused.kaiPose.mixerTime);
          assert.deepEqual(held.kaiPose.actions, paused.kaiPose.actions);
          assert.equal(held.kaiPose.shotFlash.remainingSeconds, 0);
          assert.equal(held.kaiPose.shotFlash.visible, false);
          result.pause = { before: paused.kaiPose, after: held.kaiPose };
          await activate(page.locator('#proceed'));
          await until(() => window.cv3d().phase === 'playing');
          if (!gray)
            await until((time) => window.cv3d().kaiPose.mixerTime > time, held.kaiPose.mixerTime);
          await activate(page.locator('#pause'));
          await until(() => window.cv3d().phase === 'paused');
          await activate(page.locator('#restart'));
          await until(() => window.cv3d().phase === 'playing');
          // Freeze immediately after retry so even slow rendering cannot inflate the reset check.
          await activate(page.locator('#pause'));
          await until(() => window.cv3d().phase === 'paused');
          const retry = await snap();
          assert.equal(retry.shots, 0);
          assert.equal(retry.falls, 0);
          assert.deepEqual(retry.position, initial.position);
          if (room === 'thorna') assert.equal(retry.playerHp, initial.playerHp);
          assert.equal(retry.kaiPose.currentClip, 'Idle');
          assert.equal(retry.kaiPose.shotFlash.remainingSeconds, 0);
          assert.equal(retry.kaiPose.shotFlash.visible, false);
          assert.equal(retry.kaiPose.shotFlash.previousShots, 0);
          if (!gray) {
            assert.ok(retry.kaiPose.actions.find((action) => action.clip === 'Idle').running);
            assert.ok(
              retry.kaiPose.actions.every((action) => action.clip === 'Idle' || !action.running),
            );
          }
          result.retry = retry.kaiPose;
          result.checks.push(
            'pause freezes simulation and authored clock; flash expires; retry resets Idle/shot state',
          );
          if (gray) {
            assert.deepEqual([...bridgePhases].sort(), ['paused', 'playing', 'ready']);
            result.checks.push('OhMyGame snapshot matches ready/playing/pause/retry simulation');
          } else result.checks.push('OhMyGame bridge absent without opt-in');
          await page.screenshot({ path: join(out, `${input}-${room}${gray ? '-gray' : ''}.png`) });
          if (input === 'pc' && room === 'station') {
            await page.goto(`${base}?${query}`);
            await until(() => window.cv3d?.().phase === 'ready');
            let previousOrigin = await page.evaluate(() => performance.timeOrigin);
            result.navigation = [];
            for (const targetRoom of ['thorna-arena', 'prototype-3d']) {
              await Promise.all([
                page.waitForEvent('domcontentloaded'),
                page.locator('#room-switch').click(),
              ]);
              await until(
                () =>
                  window.cv3d?.().phase === 'ready' && window.cv3d().kaiPose.currentClip === 'Idle',
              );
              const switched = await page.evaluate(() => ({
                origin: performance.timeOrigin,
                room:
                  new URL(location.href).searchParams.get('arena') === 'thorna'
                    ? 'thorna-arena'
                    : 'prototype-3d',
                debug: window.cv3d(),
                hasBridge: '__OHMYGAME_PLAYTEST__' in window,
                bridge: window.__OHMYGAME_PLAYTEST__?.snapshot() ?? null,
              }));
              assert.notEqual(switched.origin, previousOrigin, 'Room link creates a new document');
              previousOrigin = switched.origin;
              assert.equal(switched.room, targetRoom);
              assert.equal(switched.debug.gray, gray);
              assert.equal(switched.debug.shots, 0);
              checkKai(switched.debug.kaiPose);
              assert.equal(switched.debug.kaiPose.currentClip, 'Idle');
              assert.equal(switched.debug.kaiPose.shotFlash.visible, false);
              assert.equal(switched.debug.kaiPose.shotFlash.previousShots, 0);
              assert.equal(switched.hasBridge, gray);
              if (gray) {
                assert.equal(switched.bridge.room, targetRoom);
                assert.equal(switched.bridge.gray, true);
              }
              result.navigation.push(switched);
            }
            result.checks.push(
              'real room links create fresh documents/actors in both directions; bridge opt-in preserved',
            );
            await page.goto(base);
            await until(() => document.body.dataset.phase === 'ready');
            assert.equal(await page.evaluate(() => 'cv3d' in window), false);
            assert.equal(await page.evaluate(() => '__OHMYGAME_PLAYTEST__' in window), false);
            result.checks.push(
              'ordinary URL exposes neither debug Kai snapshot nor OhMyGame bridge',
            );
          }
          assert.deepEqual(result.errors, [], 'Browser errors');
          result.status = 'PASS';
          console.log(`PASS ${input} ${room}${gray ? ' gray' : ''}`);
        } catch (error) {
          result.failure = String(error);
          await page
            .screenshot({ path: join(out, `${input}-${room}${gray ? '-gray' : ''}-failure.png`) })
            .catch(() => {});
          throw error;
        } finally {
          await context.close();
        }
      }
    }
  }
  report.status = 'PASS';
} catch (error) {
  report.failure = String(error);
  process.exitCode = 1;
  console.error(error);
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await new Promise((resolveClose) => server.httpServer.close(resolveClose));
  report.finishedAt = new Date().toISOString();
  await writeFile(join(out, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(
    `${report.status}: ${report.cases.filter((test) => test.status === 'PASS').length}/${report.cases.length}; ${out}`,
  );
}
