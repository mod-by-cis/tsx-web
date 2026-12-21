#!/usr/bin/env bash
set -euo pipefail

out_dir="../branch_dist"
mkdir -p "$out_dir"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

append_file() {
  local out="$1"
  local f="$2"
  printf '===== FILE: %s =====\n' "$f" >> "$out"
  cat "$f" >> "$out"
  printf '\n\n' >> "$out"
}

out_main="$out_dir/bundle4prompt_(without)_cli_(and)_elements.txt"
: > "$out_main"
printf '# source: local (%s)\n# pattern: ./mod.ts, ./mod-new.ts, ./deno.jsonc, ./core/**/*, ./mapping/**/*, ./templates/**/*\n\n' "$sha" >> "$out_main"

for f in ./mod.ts ./mod-new.ts ./deno.jsonc; do
  if [ -f "$f" ]; then
    append_file "$out_main" "$f"
  fi
done

for dir in ./core ./mapping ./templates; do
  if [ -d "$dir" ]; then
    find "$dir" -type f -print0 | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
      append_file "$out_main" "$f"
    done
  fi
done

out_elements="$out_dir/bundle4prompt_elements.txt"
: > "$out_elements"
printf '# source: local (%s)\n# pattern: ./elements/**/*.{ts|tsx|css}\n\n' "$sha" >> "$out_elements"

if [ -d ./elements ]; then
  find ./elements -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) -print0 | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
    append_file "$out_elements" "$f"
  done
fi

wc -l -c "$out_main" "$out_elements"