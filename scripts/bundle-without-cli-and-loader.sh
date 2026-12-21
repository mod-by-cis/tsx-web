#!/usr/bin/env bash
set -euo pipefail

out_dir="../branch_dist"
mkdir -p "$out_dir"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

write_bundle() {
  local out="$1"
  local pattern="$2"
  local dir="$3"
  shift 3

  : > "$out"
  printf '# source: local (%s)\n# pattern: %s\n\n' "$sha" "$pattern" >> "$out"

  if [ -d "$dir" ]; then
    find "$dir" "$@" | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
      printf '===== FILE: %s =====\n' "$f" >> "$out"
      cat "$f" >> "$out"
      printf '\n\n' >> "$out"
    done
  fi
}

write_bundle \
  "$out_dir/bundle4prompt_core_(without)-loader.txt" \
  "./core/**/*.{ts|tsx|css} (bez ./core/loader/**)" \
  "./core" \
  -path './core/loader' -prune -o \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) -print0

write_bundle \
  "$out_dir/bundle4prompt_mapping.txt" \
  "./mapping/**/*" \
  "./mapping" \
  -type f -print0

write_bundle \
  "$out_dir/bundle4prompt_templates.txt" \
  "./templates/**/*" \
  "./templates" \
  -type f -print0

write_bundle \
  "$out_dir/bundle4prompt_elements.txt" \
  "./elements/**/*.{ts|tsx|css}" \
  "./elements" \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) -print0

wc -l -c \
  "$out_dir/bundle4prompt_core_(without)-loader.txt" \
  "$out_dir/bundle4prompt_mapping.txt" \
  "$out_dir/bundle4prompt_templates.txt" \
  "$out_dir/bundle4prompt_elements.txt"