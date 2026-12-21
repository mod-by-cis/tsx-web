#!/usr/bin/env bash
set -euo pipefail

out_dir="../branch_dist"
mkdir -p "$out_dir"
sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

awk_scan=$(mktemp)
awk_fmt=$(mktemp)
raw_tmp=$(mktemp)
trap 'rm -f "$awk_scan" "$awk_fmt" "$raw_tmp"' EXIT

cat <<'AWK' > "$awk_scan"
function emit(cmd, sl, sc, el, ec) {
  printf "%s\t%s\t%d\t%d\t%d\t%d\n", cmd, file, sl, sc, el, ec
}

BEGIN {
  is_tsx = (file ~ /\.tsx$/)
  mode = "code"
  in_class = 0
  quote = ""
  can_regex = 1
  paren_depth = 0
  bracket_depth = 0
  brace_depth = 0
  p_top = 0
  b_top = 0
  tpl_top = 0
  last_char = ""
  last_word = ""
}

{
  sub(/\r$/, "")
  line = $0
  len = length(line)
  i = 1

  while (i <= len) {
    c = substr(line, i, 1)

    if (mode == "block_comment") {
      if (substr(line, i, 2) == "*/") {
        mode = "code"
        i += 2
      } else {
        i++
      }
      continue
    }

    if (mode == "string") {
      if (c == "\\") {
        i += 2
      } else if (c == quote) {
        mode = "code"
        can_regex = 0
        last_char = c
        last_word = ""
        i++
      } else {
        i++
      }
      continue
    }

    if (mode == "template") {
      if (c == "\\") {
        i += 2
      } else if (substr(line, i, 2) == "${") {
        tpl_top++
        tpl_target[tpl_top] = brace_depth
        brace_depth++
        mode = "code"
        can_regex = 1
        last_char = "{"
        last_word = ""
        i += 2
      } else if (c == "`") {
        mode = "code"
        can_regex = 0
        last_char = "`"
        last_word = ""
        i++
      } else {
        i++
      }
      continue
    }

    if (mode == "regex") {
      if (c == "\\") {
        i += 2
        continue
      }
      if (in_class) {
        if (c == "]") in_class = 0
        i++
        continue
      }
      if (c == "[") {
        in_class = 1
        i++
        continue
      }
      if (c == "/") {
        mode = "code"
        i++
        while (i <= len && substr(line, i, 1) ~ /[A-Za-z]/) i++
        can_regex = 0
        last_char = "/"
        last_word = ""
        continue
      }
      i++
      continue
    }

    # mode == "code"
    if (c == " " || c == "\t") {
      i++
      continue
    }
    if (substr(line, i, 2) == "//") {
      break
    }
    if (substr(line, i, 2) == "/*") {
      mode = "block_comment"
      i += 2
      continue
    }
    if (c == "\"" || c == "'") {
      quote = c
      mode = "string"
      i++
      continue
    }
    if (c == "`") {
      mode = "template"
      i++
      continue
    }
    if (c == "/") {
      if (is_tsx && last_char == "<") {
        can_regex = 0
        last_char = "/"
        last_word = ""
        i++
        continue
      }
      if (is_tsx && substr(line, i, 2) == "/>" && (i + 2 > len || substr(line, i + 2, 1) ~ /[ \t;),}<]/)) {
        can_regex = 1
        last_char = ">"
        last_word = ""
        i += 2
        continue
      }
      if (can_regex) {
        mode = "regex"
        in_class = 0
      } else {
        can_regex = 1
        last_char = "/"
        last_word = ""
      }
      i++
      continue
    }
    if (c == "(") {
      paren_depth++
      can_regex = 1
      last_char = "("
      last_word = ""
      i++
      continue
    }
    if (c == ")") {
      if (paren_depth > 0) paren_depth--
      while (p_top > 0 && p_target[p_top] == paren_depth) {
        emit(p_cmd[p_top], p_sl[p_top], p_sc[p_top], NR, i)
        p_top--
      }
      can_regex = 0
      last_char = ")"
      last_word = ""
      i++
      continue
    }
    if (c == "[") {
      bracket_depth++
      can_regex = 1
      last_char = "["
      last_word = ""
      i++
      continue
    }
    if (c == "]") {
      if (bracket_depth > 0) bracket_depth--
      while (b_top > 0 && b_target[b_top] == bracket_depth) {
        emit(b_cmd[b_top], b_sl[b_top], b_sc[b_top], NR, i)
        b_top--
      }
      can_regex = 0
      last_char = "]"
      last_word = ""
      i++
      continue
    }
    if (c == "{") {
      brace_depth++
      can_regex = 1
      last_char = "{"
      last_word = ""
      i++
      continue
    }
    if (c == "}") {
      if (brace_depth > 0) brace_depth--
      if (tpl_top > 0 && brace_depth == tpl_target[tpl_top]) {
        tpl_top--
        mode = "template"
        i++
        continue
      }
      can_regex = 1
      last_char = "}"
      last_word = ""
      i++
      continue
    }

    if (c ~ /[A-Za-z_$]/) {
      j = i
      while (j <= len && substr(line, j, 1) ~ /[A-Za-z0-9_$]/) j++
      word = substr(line, i, j - i)

      if (word == "Deno" && (last_char != "." || last_word == "globalThis")) {
        cmd = "Deno"
        while (j <= len) {
          if (substr(line, j, 1) == "." && substr(line, j + 1, 1) ~ /[A-Za-z_$]/) {
            j++
            s = j
            while (j <= len && substr(line, j, 1) ~ /[A-Za-z0-9_$]/) j++
            cmd = cmd "." substr(line, s, j - s)
          } else if (substr(line, j, 2) == "?." && substr(line, j + 2, 1) ~ /[A-Za-z_$]/) {
            j += 2
            s = j
            while (j <= len && substr(line, j, 1) ~ /[A-Za-z0-9_$]/) j++
            cmd = cmd "." substr(line, s, j - s)
          } else {
            break
          }
        }

        k = j
        while (k <= len && (substr(line, k, 1) == " " || substr(line, k, 1) == "\t")) k++

        if (substr(line, k, 2) == "?." && substr(line, k + 2, 1) == "(") {
          p_top++
          p_cmd[p_top] = cmd
          p_sl[p_top] = NR
          p_sc[p_top] = i
          p_target[p_top] = paren_depth
          i = k + 2
        } else if (substr(line, k, 1) == "(") {
          p_top++
          p_cmd[p_top] = cmd
          p_sl[p_top] = NR
          p_sc[p_top] = i
          p_target[p_top] = paren_depth
          i = k
        } else if (substr(line, k, 1) == "[") {
          b_top++
          b_cmd[b_top] = cmd
          b_sl[b_top] = NR
          b_sc[b_top] = i
          b_target[b_top] = bracket_depth
          i = k
        } else {
          emit(cmd, NR, i, NR, j - 1)
          i = j
        }

        can_regex = 0
        last_char = substr(cmd, length(cmd), 1)
        last_word = ""
        continue
      }

      last_word = word
      last_char = substr(word, length(word), 1)
      if (word ~ /^(return|case|throw|typeof|void|delete|in|instanceof|of|new|yield|await|else|do)$/) {
        can_regex = 1
      } else {
        can_regex = 0
      }
      i = j
      continue
    }

    if (c == ".") {
      last_char = "."
      can_regex = 0
      i++
      continue
    }
    if (c ~ /[0-9]/) {
      can_regex = 0
      last_char = "0"
      last_word = ""
      i++
      continue
    }
    if (c ~ /[,;=?:!&|^~+*%<>-]/) {
      can_regex = 1
    } else {
      can_regex = 0
    }
    last_char = c
    last_word = ""
    i++
  }
}

END {
  while (p_top > 0) {
    emit(p_cmd[p_top], p_sl[p_top], p_sc[p_top], NR, 1)
    p_top--
  }
  while (b_top > 0) {
    emit(b_cmd[b_top], b_sl[b_top], b_sc[b_top], NR, 1)
    b_top--
  }
}
AWK

cat <<'AWK' > "$awk_fmt"
BEGIN {
  FS = "\t"
  n_cmd = 0
  total = 0
  n_files = 0
}

NF >= 6 {
  cmd = $1
  file = $2
  sl = $3
  sc = $4
  el = $5
  ec = $6

  count[cmd]++
  files[file] = 1
  lines = (sl == el) ? sl : (sl "-" el)
  entry = sprintf("PLIK: %s | LINIE: %s | POZYCJA: %s:%s-%s:%s", file, lines, sl, sc, el, ec)

  if (!(cmd in seen)) {
    seen[cmd] = 1
    cmd_order[++n_cmd] = cmd
  }
  entries[cmd, count[cmd]] = entry
  total++
}

END {
  for (c = 1; c <= n_cmd; c++) {
    cmd = cmd_order[c]
    printf "===== KOMENDA: %s (%d) =====\n", cmd, count[cmd]
    for (k = 1; k <= count[cmd]; k++) {
      print entries[cmd, k]
    }
    print ""
  }
  for (f in files) n_files++
  printf "# summary: unique_commands=%d total_usages=%d files_with_deno=%d\n", n_cmd, total, n_files
}
AWK

generate_report() {
  local out_file="$1"
  local pattern_label="$2"
  shift 2

  : > "$out_file"
  : > "$raw_tmp"
  printf '# source: local (%s)\n# pattern: %s\n# scope: Deno.* + bare Deno (pomija komentarze i stringi)\n\n' "$sha" "$pattern_label" >> "$out_file"

  for target in "$@"; do
    case "$target" in
      dir-ts:*)
        local dir="${target#dir-ts:}"
        if [ -d "$dir" ]; then
          find "$dir" -type f -name '*.ts' -print0 | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
            awk -v file="$f" -f "$awk_scan" "$f" >> "$raw_tmp"
          done
        fi
        ;;
      dir-tstsx:*)
        local dir="${target#dir-tstsx:}"
        if [ -d "$dir" ]; then
          find "$dir" -type f \( -name '*.ts' -o -name '*.tsx' \) -print0 | LC_ALL=C sort -z | while IFS= read -r -d '' f; do
            awk -v file="$f" -f "$awk_scan" "$f" >> "$raw_tmp"
          done
        fi
        ;;
      *)
        if [ -f "$target" ]; then
          awk -v file="$target" -f "$awk_scan" "$target" >> "$raw_tmp"
        fi
        ;;
    esac
  done

  LC_ALL=C sort -t$'\t' -k1,1 -k2,2 -k3,3n -k4,4n "$raw_tmp" | awk -f "$awk_fmt" >> "$out_file"
}

generate_report \
  "$out_dir/uasge-deno-in_cli_deno-old.txt" \
  "./mod.ts, ./cli/deno-old/**/*.ts" \
  "./mod.ts" "dir-ts:./cli/deno-old"

generate_report \
  "$out_dir/uasge-deno-in_cli_deno-new.txt" \
  "./mod-new.ts, ./cli/deno-new/**/*.ts" \
  "./mod-new.ts" "dir-ts:./cli/deno-new"

generate_report \
  "$out_dir/uasge-deno-in_core.txt" \
  "./mod-new.ts, ./mod.ts, ./core/**/*.{ts|tsx}" \
  "./mod-new.ts" "./mod.ts" "dir-tstsx:./core"

generate_report \
  "$out_dir/uasge-deno-in_other.txt" \
  "./{elements|mapping|templates}/**/*.{ts|tsx}" \
  "dir-tstsx:./elements" "dir-tstsx:./mapping" "dir-tstsx:./templates"

wc -l -c \
  "$out_dir/uasge-deno-in_cli_deno-old.txt" \
  "$out_dir/uasge-deno-in_cli_deno-new.txt" \
  "$out_dir/uasge-deno-in_core.txt" \
  "$out_dir/uasge-deno-in_other.txt"