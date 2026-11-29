#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")" && pwd)"
stage="$root/source/stages/Cyber"
bin="$root/source/node_modules/.bin"
if [[ ! -x "$bin/vitest" ]]; then echo 'Run npm ci in source/ before verification.' >&2; exit 1; fi
cd "$stage"
"$bin/vitest" run
"$bin/tsc" --noEmit --strict --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions --resolveJsonModule --lib ES2022,DOM,DOM.Iterable *.ts
"$bin/vite" build
cd dist
sha256sum --quiet -c "$root/build-SHA256SUMS.txt"
printf 'Four rebuilt detached pages match the sealed 17:23 ICT build, byte for byte.\n'
