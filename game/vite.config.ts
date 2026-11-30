import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const sha256 = (bytes: string | Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const roomFiles = [
  'data/prototype3d.json',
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
          for (const name of roomFiles) {
            files.set(name, sha256(await readFile(join(publicDir, name))));
          }
        } catch {
          return; // Bản thiếu dữ liệu không được gán nhãn như một gói đã hoàn chỉnh.
        }
        const fingerprint = () =>
          sha256(JSON.stringify([...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))));
        const tags = [
          {
            tag: 'meta',
            attrs: { name: 'cv-prototype3d-artifact-sha256', content: fingerprint() },
            injectTo: 'head' as const,
          },
        ];
        try {
          for (const name of arenaFiles)
            files.set(name, sha256(await readFile(join(publicDir, name))));
        } catch {
          return tags;
        }
        files.set('index.html', sha256(html));
        tags.push({
          tag: 'meta',
          attrs: { name: 'cv-thorna-arena-artifact-sha256', content: fingerprint() },
          injectTo: 'head',
        });
        return tags;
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
