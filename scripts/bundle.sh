#!/usr/bin/env bash
# @project-metadata
# @path ./scripts/bundle-main.sh
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description Skleja pliki gałęzi main w jeden plik tekstowy w ../branch_dist/docs.

set -euo pipefail

out_dir="../branch_dist/docs"
mkdir -p "$out_dir"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

append_file() {
  local out="$1"
  local f="$2"
  printf '===== FILE: %s =====\n' "$f" >> "$out"
  cat "$f" >> "$out"
  printf '\n\n' >> "$out"
}

write_dir_files() {
  local out="$1"
  local dir="$2"
  shift 2
  if [ -d "$dir" ]; then
    find "$dir" "$@" | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
      append_file "$out" "$f"
    done
  fi
}

# 1. core + punkt(y) wejścia + manifest
out_core="$out_dir/bundle4prompt_core.txt"
: > "$out_core"
printf '# source: local (%s)\n# pattern: ./mod.ts, ./mod-new.ts, ./deno.json(c), ./core/**/*\n\n' "$sha" >> "$out_core"
for f in ./mod.ts ./mod-new.ts ./deno.json ./deno.jsonc; do
  [ -f "$f" ] && append_file "$out_core" "$f"
done
write_dir_files "$out_core" "./core" -type f -print0

# 2. mapping + templates (bez ciężkiego templates/types, jeśli nie jest potrzebne)
out_meta="$out_dir/bundle4prompt_mapping_templates.txt"
: > "$out_meta"
printf '# source: local (%s)\n# pattern: ./mapping/**/*, ./templates/**/* (bez ./templates/types/**)\n\n' "$sha" >> "$out_meta"
write_dir_files "$out_meta" "./mapping" -type f -print0
write_dir_files "$out_meta" "./templates" -path './templates/types' -prune -o -type f -print0

# 3. infra + mod.ts (oraz mod-new.ts, jeśli obecne)
out_infra="$out_dir/bundle4prompt_infra.txt"
: > "$out_infra"
printf '# source: local (%s)\n# pattern: ./mod.ts, ./mod-new.ts, ./infra/**/*\n\n' "$sha" >> "$out_infra"
for f in ./mod.ts ./mod-new.ts; do
  [ -f "$f" ] && append_file "$out_infra" "$f"
done
write_dir_files "$out_infra" "./infra" -type f -print0

# 4. elements
out_elements="$out_dir/bundle4prompt_elements.txt"
: > "$out_elements"
printf '# source: local (%s)\n# pattern: ./elements/**/*\n\n' "$sha" >> "$out_elements"
write_dir_files "$out_elements" "./elements" -type f -print0

wc -l -c "$out_core" "$out_meta" "$out_infra" "$out_elements"