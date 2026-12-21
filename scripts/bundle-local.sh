#!/usr/bin/env bash
set -euo pipefail

mkdir -p ./__to_delete/tmp

out_old="./__to_delete/tmp/bundle4prompt_cli_deno-old.txt"
: > "$out_old"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")
printf '# source: local (%s)\n# pattern: ./mod.ts, ./cli/deno-old/**/*.ts\n\n' "$sha" >> "$out_old"
if [ -f ./mod.ts ]; then
  printf '===== FILE: ./mod.ts =====\n' >> "$out_old"
  cat ./mod.ts >> "$out_old"
  printf '\n\n' >> "$out_old"
fi
find ./cli/deno-old -type f -name '*.ts' -print0 2>/dev/null | sort -z | while IFS= read -r -d '' f; do
  printf '===== FILE: %s =====\n' "$f" >> "$out_old"
  cat "$f" >> "$out_old"
  printf '\n\n' >> "$out_old"
done

out_new="./__to_delete/tmp/bundle4prompt_cli_deno-new.txt"
: > "$out_new"
printf '# source: local (%s)\n# pattern: ./mod-new.ts, ./cli/deno-new/**/*.ts\n\n' "$sha" >> "$out_new"
if [ -f ./mod-new.ts ]; then
  printf '===== FILE: ./mod-new.ts =====\n' >> "$out_new"
  cat ./mod-new.ts >> "$out_new"
  printf '\n\n' >> "$out_new"
fi
find ./cli/deno-new -type f -name '*.ts' -print0 2>/dev/null | sort -z | while IFS= read -r -d '' f; do
  printf '===== FILE: %s =====\n' "$f" >> "$out_new"
  cat "$f" >> "$out_new"
  printf '\n\n' >> "$out_new"
done

wc -l -c ./__to_delete/tmp/*.txt
