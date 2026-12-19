#!/usr/bin/env bash
# Run all draft visual/technical previews using an already installed CPU toolchain.
set -euo pipefail
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)
cd "$repo"
out=${1:-"$repo/previews"}
mapfile -t ids < <(node --input-type=module -e 'import fs from "node:fs"; for(const a of JSON.parse(fs.readFileSync("engine/assets/catalog.json"))) console.log(a.id)')
node engine/cine3d/tools/test-assets.mjs "${ids[@]}"
node engine/cine3d/ocean/test-ocean.mjs
node engine/cine3d/tools/asset_preview.mjs --out "$out" "${ids[@]}"
