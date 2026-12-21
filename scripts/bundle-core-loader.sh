#!/usr/bin/env bash
set -euo pipefail

out="../branch_dist/bundle4prompt_core_loader.txt"
mkdir -p "$(dirname "$out")"
: > "$out"

sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")
printf '# source: local (%s)\n# pattern: ./core/loader/**/*.ts\n\n' "$sha" >> "$out"

if [ -d ./core/loader ]; then
  find ./core/loader -type f -name '*.ts' -print0 | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
    printf '===== FILE: %s =====\n' "$f" >> "$out"
    cat "$f" >> "$out"
    printf '\n\n' >> "$out"
  done
fi

wc -l -c "$out"