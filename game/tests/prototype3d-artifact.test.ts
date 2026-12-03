import { appendFileSync, copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataSource = fileURLToPath(new URL('../../03-Data/', import.meta.url));
const configFile = join(root, 'vite.config.ts');
const names = ['cv-prototype3d-artifact-sha256', 'cv-thorna-arena-artifact-sha256'] as const;

function fixture(publicDir: string) {
  cpSync(join(root, 'public', 'assets'), join(publicDir, 'assets'), { recursive: true });
  mkdirSync(join(publicDir, 'data'));
  for (const file of ['audio.json', 'prototype3d.json', 'thorna-arena.json']) {
    copyFileSync(join(dataSource, file), join(publicDir, 'data', file));
  }
}

async function stamps(publicDir: string, changeHtml = false) {
  const result = await build({
    root,
    configFile,
    publicDir,
    logLevel: 'silent',
    build: { write: false },
    plugins: changeHtml
      ? [
          {
            name: 'test-root-html-change',
            transformIndexHtml: {
              order: 'pre',
              handler: (html) =>
                html.replace('Nạp mã', 'Đang mở mã') + '\n<!-- mô phỏng sửa gốc -->',
            },
          },
        ]
      : [],
  });
  if (Array.isArray(result) || !('output' in result)) throw new Error('Expected one Vite output');
  const entry = result.output.find((part) => part.fileName === 'index.html');
  if (entry?.type !== 'asset' || typeof entry.source !== 'string') {
    throw new Error('Expected built index.html');
  }
  const html = entry.source;
  return names.map(
    (name) => html.match(new RegExp(`name="${name}" content="([a-f0-9]{64})"`))?.[1],
  );
}

describe('ST-22-26: provenance on the actual 3D root Vite build', () => {
  const temp = mkdtempSync(join(tmpdir(), 'cv3d-fingerprint-'));
  let stock: Awaited<ReturnType<typeof stamps>>;
  beforeAll(async () => {
    const publicDir = join(temp, 'baseline');
    fixture(publicDir);
    stock = await stamps(publicDir);
    expect(stock[0]).toMatch(/^[a-f0-9]{64}$/);
    expect(stock[1]).toMatch(/^[a-f0-9]{64}$/);
    expect(stock[1]).not.toBe(stock[0]);
  }, 30_000);
  afterAll(() => rmSync(temp, { recursive: true, force: true }));

  it('changes both identifiers when the shared audio data changes', async () => {
    const publicDir = join(temp, 'settings');
    fixture(publicDir);
    // Still the same valid configuration after parsing, but not the same shipped bytes.
    appendFileSync(join(publicDir, 'data/audio.json'), '\n');
    const [prologue, arena] = await stamps(publicDir);
    expect(prologue).toMatch(/^[a-f0-9]{64}$/);
    expect(arena).toMatch(/^[a-f0-9]{64}$/);
    expect(prologue).not.toBe(stock[0]);
    expect(arena).not.toBe(stock[1]);
  }, 30_000);

  it('changes only the room which uses a modified track', async () => {
    for (const [name, index] of [
      ['jet-prologue.m4a', 0],
      ['verdant-peak.m4a', 1],
    ] as const) {
      const publicDir = join(temp, name);
      fixture(publicDir);
      // Isolated byte probe, not an audio fixture intended to decode.
      appendFileSync(join(publicDir, 'assets', 'audio', name), 'changed');
      const reread = await stamps(publicDir);
      expect(reread[index]).toMatch(/^[a-f0-9]{64}$/);
      expect(reread[index]).not.toBe(stock[index]);
      expect(reread[1 - index]).toBe(stock[1 - index]);
    }
  }, 30_000);

  it('withholds only the incomplete room when its expected track is missing', async () => {
    for (const [name, index] of [
      ['jet-prologue.m4a', 0],
      ['verdant-drive.m4a', 1],
    ] as const) {
      const publicDir = join(temp, 'no-' + name);
      fixture(publicDir);
      rmSync(join(publicDir, 'assets', 'audio', name));
      const reread = await stamps(publicDir);
      expect(reread[index]).toBeUndefined();
      expect(reread[1 - index]).toBe(stock[1 - index]);
    }
  }, 30_000);

  it('withholds both identifiers for missing or unusable shared audio data', async () => {
    const publicDir = join(temp, 'audio-unavailable');
    fixture(publicDir);
    const audio = join(publicDir, 'data/audio.json');
    appendFileSync(audio, 'invalid JSON');
    expect(await stamps(publicDir)).toEqual([undefined, undefined]);
    rmSync(audio);
    expect(await stamps(publicDir)).toEqual([undefined, undefined]);
  }, 30_000);

  it('changes both stamps when the root HTML changes', async () => {
    const publicDir = join(temp, 'html');
    fixture(publicDir);
    const [prologue, arena] = await stamps(publicDir, true);
    expect(prologue).toMatch(/^[a-f0-9]{64}$/);
    expect(arena).toMatch(/^[a-f0-9]{64}$/);
    expect(prologue).not.toBe(stock[0]);
    expect(arena).not.toBe(stock[1]);
  }, 30_000);
});
