#!/usr/bin/env bash
# @project-metadata
# @path ./scripts/bundle-main.sh
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description Skleja pliki gałęzi main w jeden plik tekstowy w ../branch_dist/docs.

set -euo pipefail

# ============================================================================
# USTAWIENIA — tylko tu dopisujesz nowe adresy
#
# Jeden wiersz = jeden plik wynikowy: "nazwa | co wziąć | czego nie brać"
#   nazwa          → ../branch_dist/docs/bundle4prompt_<nazwa>.txt
#   co wziąć       → pliki i foldery (foldery w całości, z podfolderami), oddzielone spacją;
#                    brakujące są pomijane bez błędu
#   czego nie brać → foldery albo pliki do pominięcia (pole może zostać puste)
# ============================================================================
BUNDLES=(
  "core              | ./mod.ts ./mod-new.ts ./deno.json ./deno.jsonc ./core |"
  "mapping_templates | ./mapping ./templates                               | ./templates/types"
  "infra             | ./mod.ts ./mod-new.ts ./infra                        |"
  "elements          | ./elements ./controls                                |"
)

out_dir="../branch_dist/docs"
# ============================================================================

mkdir -p "$out_dir"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

append_file() {
  local out="$1"
  local f="$2"
  printf '===== FILE: %s =====\n' "$f" >> "$out"
  cat "$f" >> "$out"
  printf '\n\n' >> "$out"
}

# Pliki folderu po kolei (sortowanie LC_ALL=C), bez wykluczonych ścieżek.
write_dir_files() {
  local out="$1"
  local dir="$2"
  shift 2
  local prune=()
  local ex
  for ex in "$@"; do
    [ ${#prune[@]} -gt 0 ] && prune+=( -o )
    prune+=( -path "$ex" )
  done
  if [ ${#prune[@]} -gt 0 ]; then
    find "$dir" \( "${prune[@]}" \) -prune -o -type f -print0
  else
    find "$dir" -type f -print0
  fi | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
    append_file "$out" "$f"
  done
}

trim() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  printf '%s' "${s%"${s##*[![:space:]]}"}"
}

outputs=()
for entry in "${BUNDLES[@]}"; do
  IFS='|' read -r name paths excludes <<< "$entry"
  name=$(trim "$name")
  read -r -a path_list <<< "$paths"
  read -r -a exclude_list <<< "${excludes:-}"

  out="$out_dir/bundle4prompt_${name}.txt"
  : > "$out"
  pattern=""
  for p in "${path_list[@]}"; do
    if [ -d "$p" ]; then pattern+="${pattern:+, }$p/**/*"; else pattern+="${pattern:+, }$p"; fi
  done
  [ ${#exclude_list[@]} -gt 0 ] && pattern+=" (bez: ${exclude_list[*]})"
  printf '# source: local (%s)\n# pattern: %s\n\n' "$sha" "$pattern" >> "$out"

  for p in "${path_list[@]}"; do
    if [ -d "$p" ]; then
      write_dir_files "$out" "$p" "${exclude_list[@]}"
    elif [ -f "$p" ]; then
      append_file "$out" "$p"
    fi
  done
  outputs+=( "$out" )
done

wc -l -c "${outputs[@]}"
