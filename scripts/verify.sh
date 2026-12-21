#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
qa=checks/edition22
python3 "$qa/verify-source.py" scenario/public/edition22.scenario scenario/public/edition22.json dist/edition22/manuscript.js
node "$qa/import-text.mjs" scenario/public/edition22.json
for name in paths-test.mjs direction-test.cjs locations-test.mjs animation-test.mjs continuity-audio.mjs sound-test.mjs novel-test.mjs all-paths.cjs; do
  node "$qa/$name"
done
node "$qa/prepare.mjs" --check
