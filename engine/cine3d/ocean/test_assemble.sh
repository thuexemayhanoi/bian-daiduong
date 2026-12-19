#!/usr/bin/env bash
# Regression: invoke assembly exactly as a caller would, using relative paths.
set -euo pipefail
tool=$(realpath "$(dirname "${BASH_SOURCE[0]}")/../tools/assemble_v2.mjs")
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
cd -- "$scratch"
mkdir -p 'film dir/build/chunk'
printf '{"id":"fixture","dur":2}\n' > 'film dir/film.json'
f='film dir/build/chunk/part_000.mp4'
ffmpeg -v error -f lavfi -i 'color=c=blue:s=64x48:r=24:d=1' -an -c:v libx264 -threads 1 -pix_fmt yuv420p "$f"
cp -- "$f" 'film dir/build/chunk/part_001.mp4'
for i in 0 1; do
  printf -v f 'film dir/build/chunk/part_%03d.mp4' "$i"
  sum=$(sha256sum -- "$f"); sum=${sum%% *}
  printf '{"f0":%s,"f1":%s,"fps":24,"profile":"FAST","sha256":"%s"}\n' "$((i * 24))" "$(((i + 1) * 24))" "$sum" > "$f.ok"
done
if [[ -n "${ASSEMBLE_TEST_ENTRY:-}" ]]; then tool=$ASSEMBLE_TEST_ENTRY; fi
node "$tool" 'film dir/film.json' 'film dir/build/chunk'
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync('film dir/build/fixture.assemble.json'));
assert.deepEqual({frames:r.frames, parts:r.parts, mode:r.mode}, {frames:48, parts:2, mode:'stream-copy'});
JS
