import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { parseAudioConfig } from './src/core/audio-config';

const sha256 = (bytes: string | Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const sharedRoomFiles = [
  'data/prototype3d.json',
  'data/audio.json',
  'assets/prototype3d/kai.glb',
  'assets/prototype3d/terrain-kit.glb',
];
const arenaFiles = [
  'data/thorna-arena.json',
  'assets/prototype3d/thorna.glb',
  'assets/prototype3d/verdant-kit.glb',
  'assets/prototype3d/verdant-scenery.glb',
];

/** Dấu vân tay của bản build phòng 3D. */
function prototypeRoomArtifact(): Plugin {
  let publicDir: string;
  return {
    name: 'prototype-room-artifact',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    transformIndexHtml: {
      order: 'post',
      async handler(html, { path, chunk, bundle }) {
        if (path !== '/index.html' || !chunk || !bundle || !publicDir) return;
        const files = new Map<string, string>();
        const visit = (name: string): boolean => {
          if (files.has(name)) return true;
          const part = bundle[name];
          if (!part) return false;
          if (part.type === 'asset') {
            files.set(name, sha256(part.source));
            return true;
          }
          files.set(name, sha256(part.code));
          return [
            ...part.imports,
            ...part.dynamicImports,
            ...(part.viteMetadata?.importedCss ?? []),
            ...(part.viteMetadata?.importedAssets ?? []),
          ].every(visit);
        };
        if (!visit(chunk.fileName)) return;
        try {
          const audio = await readFile(join(publicDir, 'data/audio.json'));
          const music = parseAudioConfig(JSON.parse(audio.toString('utf8')) as unknown).music;
          files.set('index.html', sha256(html));
          for (const name of sharedRoomFiles) {
            files.set(
              name,
              sha256(name === 'data/audio.json' ? audio : await readFile(join(publicDir, name))),
            );
          }
          async function fingerprint(extraFiles: string[]) {
            try {
              const room = new Map(files);
              for (const name of extraFiles)
                room.set(name, sha256(await readFile(join(publicDir, name))));
              return sha256(
                JSON.stringify([...room].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))),
              );
            } catch {
              return undefined;
            }
          }
          const musicFiles = (room: 'prologue' | 'boss') =>
            music?.[room].stems.map(({ file }) => `assets/audio/${file}`) ?? [];
          const stamps = [
            ['cv-prototype3d-artifact-sha256', await fingerprint(musicFiles('prologue'))],
            [
              'cv-thorna-arena-artifact-sha256',
              await fingerprint([...arenaFiles, ...musicFiles('boss')]),
            ],
          ];
          // Một phòng thiếu asset không che dấu của phòng còn lại.
          return stamps.flatMap(([name, content]) =>
            name && content
              ? [{ tag: 'meta', attrs: { name, content }, injectTo: 'head' as const }]
              : [],
          );
        } catch {
          return; // Thiếu dữ liệu chung hoặc cấu hình âm lỗi: cả hai phòng chưa đủ gói.
        }
      },
    },
  };
}

export default defineConfig({
  // Đường dẫn tương đối để bản build chạy được trong Capacitor và khi mở từ thư mục con.
  base: './',
  appType: 'mpa',
  plugins: [prototypeRoomArtifact()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    // Three.js và GLTFLoader dùng chung một chunk nén khoảng 155 KiB.
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
