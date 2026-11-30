// Chép cấu hình 3D từ 03-Data sang public/data/ để game nạp lúc chạy.
// Không sửa tay public/data/: thư mục này bị gitignore và được tạo lại mỗi lần dev/build.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const files = ['prototype3d.json', 'thorna-arena.json', 'audio.json'];
const source = resolve(here, '../../03-Data');
const target = resolve(here, '../public/data');

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

for (const name of files) copyFileSync(join(source, name), join(target, name));
console.log(`sync-data: ${files.join(', ')} -> public/data`);
