#!/usr/bin/env bash
# @project-metadata
# @path ./scripts/info.sh
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description Zestawienie plików repozytorium (rozmiary) do ../branch_dist/conf/info.txt.

set -euo pipefail

out_file="../branch_dist/conf/info.txt"
mkdir -p "$(dirname "$out_file")"

sha=$(git rev-parse --short HEAD 2>/dev/null || echo "local")
now=$(date '+%Y-%m-%d %H:%M:%S %z' 2>/dev/null || echo "unknown")

awk_script=$(mktemp)
trap 'rm -f "$awk_script"' EXIT

cat <<'AWK' > "$awk_script"
function human_size(b) {
  if (b < 1024) return sprintf("%d B", b)
  if (b < 1048576) return sprintf("%.2f KiB", b / 1024)
  if (b < 1073741824) return sprintf("%.2f MiB", b / 1048576)
  return sprintf("%.2f GiB", b / 1073741824)
}

function pct(part, whole) {
  return (whole > 0) ? sprintf("%6.2f%%", (100.0 * part) / whole) : "  0.00%"
}

function get_exts(base, is_dot, out,    s, first_d, last_d, i) {
  if (substr(base, length(base), 1) == ".") {
    out["simple"] = is_dot ? "<dotfile bez rozsz.>" : "<brak rozszerzenia>"
    out["compound"] = out["simple"]
    return
  }
  s = is_dot ? substr(base, 2) : base
  first_d = index(s, ".")
  if (first_d == 0) {
    out["simple"] = is_dot ? "<dotfile bez rozsz.>" : "<brak rozszerzenia>"
    out["compound"] = out["simple"]
    return
  }
  last_d = first_d
  for (i = first_d + 1; i <= length(s); i++) {
    if (substr(s, i, 1) == ".") last_d = i
  }
  out["simple"] = substr(s, last_d)
  out["compound"] = substr(s, first_d)
}

function sort_by_count(counts, keys,    n, k, i, j, tmp) {
  n = 0
  for (k in counts) keys[++n] = k
  for (i = 2; i <= n; i++) {
    tmp = keys[i]
    j = i - 1
    while (j >= 1 && (counts[keys[j]] < counts[tmp] || (counts[keys[j]] == counts[tmp] && keys[j] > tmp))) {
      keys[j + 1] = keys[j]
      j--
    }
    keys[j + 1] = tmp
  }
  return n
}

function sort_alpha(set_arr, keys,    n, k, i, j, tmp) {
  n = 0
  for (k in set_arr) keys[++n] = k
  for (i = 2; i <= n; i++) {
    tmp = keys[i]
    j = i - 1
    while (j >= 1 && keys[j] > tmp) {
      keys[j + 1] = keys[j]
      j--
    }
    keys[j + 1] = tmp
  }
  return n
}

function sort_num(set_arr, keys,    n, k, i, j, tmp) {
  n = 0
  for (k in set_arr) keys[++n] = k + 0
  for (i = 2; i <= n; i++) {
    tmp = keys[i]
    j = i - 1
    while (j >= 1 && keys[j] > tmp) {
      keys[j + 1] = keys[j]
      j--
    }
    keys[j + 1] = tmp
  }
  return n
}

BEGIN {
  max_depth_all = 0
  max_depth_work = 0
}

{
  sub(/\r$/, "", $0)
  t1 = index($0, "\t")
  if (t1 == 0) next
  ftype = substr($0, 1, t1 - 1)
  rest = substr($0, t1 + 1)

  t2 = index(rest, "\t")
  if (t2 == 0) next
  fsize = substr(rest, 1, t2 - 1) + 0
  rest = substr(rest, t2 + 1)

  t3 = index(rest, "\t")
  if (t3 == 0) next
  fmode = substr(rest, 1, t3 - 1)
  fpath = substr(rest, t3 + 1)

  rel = fpath
  sub(/^\.\//, "", rel)
  if (rel == "" || rel == ".") next

  depth = split(rel, segs, "/")
  base = segs[depth]
  is_dot_name = (substr(base, 1, 1) == ".") ? 1 : 0
  in_dot_parent = 0
  for (i = 1; i < depth; i++) {
    if (substr(segs[i], 1, 1) == ".") {
      in_dot_parent = 1
      break
    }
  }
  is_hidden_path = (is_dot_name || in_dot_parent) ? 1 : 0
  in_git = (segs[1] == ".git") ? 1 : 0

  if (depth > max_depth_all) max_depth_all = depth
  if (!in_git && depth > max_depth_work) max_depth_work = depth
  depths_seen[depth] = 1

  total_entries++
  if (!in_git) work_entries++

  top_key = (depth == 1 && ftype != "d") ? ". (pliki główne ./)" : ("./" segs[1] "/")
  top_seen[top_key] = 1

  if (ftype == "d") {
    dirs_total++
    depth_dirs_all[depth]++
    top_dirs_total[top_key]++

    if (depth == 1) dirs_root++
    else dirs_nested++

    if (!is_hidden_path) {
      dirs_visible++
      top_dirs_vis[top_key]++
      if (depth == 1) dirs_visible_root++
      else dirs_visible_nested++
    } else {
      dirs_hidden_path++
      top_dirs_hid[top_key]++
      if (is_dot_name) {
        dirs_dot_name++
        if (depth == 1) dirs_dot_name_root++
        else dirs_dot_name_nested++
      } else {
        dirs_inside_dot_only++
      }
    }

    if (!in_git) {
      work_dirs_total++
      depth_dirs_work[depth]++
      if (!is_hidden_path) work_dirs_visible++
      else {
        work_dirs_hidden_path++
        if (is_dot_name) work_dirs_dot_name++
        else work_dirs_inside_dot_only++
        hidden_dirs_list[fpath] = 1
      }
    }
    next
  }

  # Wszystkie wpisy niebędące katalogami (pliki zwykłe, symlinki, inne)
  files_total++
  bytes_total += fsize
  depth_files_all[depth]++
  top_files_total[top_key]++
  top_bytes_total[top_key] += fsize

  if (depth == 1) files_root++
  else files_nested++

  if (ftype == "f") files_reg++
  else if (ftype == "l") files_sym++
  else files_other++

  perm3 = (length(fmode) > 3) ? substr(fmode, length(fmode) - 2) : fmode
  is_exec = (ftype == "f" && perm3 ~ /[1357]/) ? 1 : 0
  is_empty = (ftype == "f" && fsize == 0) ? 1 : 0
  is_backup = (base ~ /_backup(\.|$)/ || base ~ /\.(bak|orig)$/ || base ~ /~$/) ? 1 : 0

  if (is_exec) files_exec_all++
  if (is_empty) files_empty_all++
  if (is_backup) files_backup_all++

  if (!is_hidden_path) {
    files_visible++
    top_files_vis[top_key]++
    if (depth == 1) files_visible_root++
    else files_visible_nested++
  } else {
    files_hidden_path++
    top_files_hid[top_key]++
    if (is_dot_name && !in_dot_parent) files_dot_in_vis_dir++
    else if (is_dot_name && in_dot_parent) files_dot_in_hid_dir++
    else files_plain_in_hid_dir++

    if (is_dot_name) {
      files_dot_name++
      top_files_dotname[top_key]++
    }
  }

  get_exts(base, is_dot_name, exts)
  s_ext = exts["simple"]
  c_ext = exts["compound"]

  ext_all_cnt[s_ext]++
  ext_all_bytes[s_ext] += fsize

  if (!in_git) {
    work_files_total++
    work_bytes_total += fsize
    depth_files_work[depth]++

    if (depth == 1) work_files_root++
    else work_files_nested++

    if (ftype == "f") work_files_reg++
    else if (ftype == "l") work_files_sym++
    else work_files_other++

    if (is_exec) files_exec_work++
    if (is_empty) files_empty_work++
    if (is_backup) {
      files_backup_work++
      backup_files_list[fpath] = 1
    }

    if (!is_hidden_path) {
      work_files_visible++
      if (s_ext == "<brak rozszerzenia>") noext_visible_list[fpath] = 1
    } else {
      work_files_hidden_path++
      if (is_dot_name) work_files_dot_name++
      else work_files_plain_in_hid_dir++
      hidden_files_list[fpath] = 1
    }

    ext_work_cnt[s_ext]++
    ext_work_bytes[s_ext] += fsize
    cext_work_cnt[c_ext]++
    cext_work_bytes[c_ext] += fsize
  }
}

END {
  print "=============================================================================="
  print "1. PODSUMOWANIE OGÓLNE (./* ORAZ ./**/*, BEZ KROPKI STARTOWEJ .)"
  print "=============================================================================="
  printf "  %-48s %8d  (bez .git/: %d)\n", "Wszystkie wpisy (pliki + foldery):", total_entries + 0, work_entries + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Wszystkie pliki łącznie:", files_total + 0, work_files_total + 0
  printf "    %-46s %8d  (bez .git/: %d)\n", "- bezpośrednio w ./ (./*, głębokość 1):", files_root + 0, work_files_root + 0
  printf "    %-46s %8d  (bez .git/: %d)\n", "- w podkatalogach (./**/*, głębokość >= 2):", files_nested + 0, work_files_nested + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Wszystkie foldery łącznie (bez .):", dirs_total + 0, work_dirs_total + 0
  printf "    %-46s %8d\n", "- bezpośrednio w ./ (./*, głębokość 1):", dirs_root + 0
  printf "    %-46s %8d  (bez .git/: %d)\n", "- w podkatalogach (./**/*, głębokość >= 2):", dirs_nested + 0, (work_dirs_total - (dirs_root - (".git" in top_seen || "./.git/" in top_seen ? 1 : 0)))
  printf "  %-48s %8d  (bez .git/: %d)\n", "Maksymalna głębokość ścieżki:", max_depth_all, max_depth_work
  printf "  %-48s %s (%d B)\n", "Łączny rozmiar plików (całość):", human_size(bytes_total + 0), bytes_total + 0
  printf "  %-48s %s (%d B)\n", "Łączny rozmiar plików (bez .git/):", human_size(work_bytes_total + 0), work_bytes_total + 0
  print ""

  print "=============================================================================="
  print "2. ELEMENTY JAWNE VS UKRYTE (\"DOTTED\")"
  print "=============================================================================="
  print "  [PLIKI]"
  printf "  %-52s %8d\n", "Pliki całkowicie jawne (nazwa i ścieżka jawna):", files_visible + 0
  printf "    %-50s %8d\n", "- w katalogu głównym (./*):", files_visible_root + 0
  printf "    %-50s %8d\n", "- w podkatalogach (./**/*):", files_visible_nested + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "Pliki z własną nazwą od kropki (basename .*):", files_dot_name + 0, work_files_dot_name + 0
  printf "    %-50s %8d\n", "- w jawnych folderach (np. ./.gitignore):", files_dot_in_vis_dir + 0
  printf "    %-50s %8d\n", "- wewnątrz ukrytych folderów:", files_dot_in_hid_dir + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "Pliki o jawnej nazwie w ukrytym folderze:", files_plain_in_hid_dir + 0, work_files_plain_in_hid_dir + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "RAZEM pliki w strefie ukrytej (nazwa lub ścieżka .*):", files_hidden_path + 0, work_files_hidden_path + 0
  print ""
  print "  [FOLDERY (bez .)]"
  printf "  %-52s %8d\n", "Foldery całkowicie jawne (nazwa i ścieżka jawna):", dirs_visible + 0
  printf "    %-50s %8d\n", "- w katalogu głównym (./*):", dirs_visible_root + 0
  printf "    %-50s %8d\n", "- w podkatalogach (./**/*):", dirs_visible_nested + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "Foldery z własną nazwą od kropki (basename .*):", dirs_dot_name + 0, work_dirs_dot_name + 0
  printf "    %-50s %8d\n", "- w katalogu głównym (./.*):", dirs_dot_name_root + 0
  printf "    %-50s %8d\n", "- w podkatalogach (./**/.*):", dirs_dot_name_nested + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "Podfoldery o jawnej nazwie w ukrytym folderze:", dirs_inside_dot_only + 0, work_dirs_inside_dot_only + 0
  printf "  %-52s %8d  (bez .git/: %d)\n", "RAZEM foldery w strefie ukrytej (nazwa lub ścieżka .*):", dirs_hidden_path + 0, work_dirs_hidden_path + 0
  print ""

  print "=============================================================================="
  print "3. RODZAJE WPISÓW SYSTEMOWYCH I CECHY SZCZEGÓLNE PLIKÓW"
  print "=============================================================================="
  printf "  %-48s %8d  (bez .git/: %d)\n", "Zwykłe pliki (regular files):", files_reg + 0, work_files_reg + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Katalogi (directories):", dirs_total + 0, work_dirs_total + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Dowiązania symboliczne (symlinks):", files_sym + 0, work_files_sym + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Inne obiekty ( potoki / gniazda / urządzenia ):", files_other + 0, work_files_other + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Pliki puste (0 B):", files_empty_all + 0, files_empty_work + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Pliki z bitem wykonywalności (+x):", files_exec_all + 0, files_exec_work + 0
  printf "  %-48s %8d  (bez .git/: %d)\n", "Pliki kopii zapasowych (*_backup*, *.bak, *~):", files_backup_all + 0, files_backup_work + 0
  print ""

  print "=============================================================================="
  print "4. ROZKŁAD WEDŁUG KATALOGÓW 1. POZIOMU (./*)"
  print "=============================================================================="
  printf "  %-26s %8s %8s %8s %9s %9s %12s\n", "LOKALIZACJA", "PLIKI", "JAWNE", "UKRYTE*", "FOLDERY", "F.JAWNE", "ROZMIAR"
  printf "  %-26s %8s %8s %8s %9s %9s %12s\n", "--------------------------", "--------", "--------", "--------", "---------", "---------", "------------"
  n_top = sort_alpha(top_seen, top_keys)
  for (i = 1; i <= n_top; i++) {
    k = top_keys[i]
    printf "  %-26s %8d %8d %8d %9d %9d %12s\n", \
      k, top_files_total[k] + 0, top_files_vis[k] + 0, top_files_hid[k] + 0, \
      top_dirs_total[k] + 0, top_dirs_vis[k] + 0, human_size(top_bytes_total[k] + 0)
  }
  printf "  %-26s %8s %8s %8s %9s %9s %12s\n", "--------------------------", "--------", "--------", "--------", "---------", "---------", "------------"
  printf "  %-26s %8d %8d %8d %9d %9d %12s\n", \
    "RAZEM", files_total + 0, files_visible + 0, files_hidden_path + 0, \
    dirs_total + 0, dirs_visible + 0, human_size(bytes_total + 0)
  print "  (* UKRYTE = pliki z nazwą .* oraz pliki wewnątrz ukrytych katalogów; FOLDERY obejmują sam katalog 1. poziomu i jego podkatalogi)"
  print ""

  print "=============================================================================="
  print "5. ROZKŁAD WEDŁUG GŁĘBOKOŚCI ZAGNIEŻDŻENIA"
  print "=============================================================================="
  printf "  %-12s %14s %14s %18s %18s\n", "GŁĘBOKOŚĆ", "PLIKI (CAŁOŚĆ)", "FOLDERY (CAŁ.)", "PLIKI (BEZ .git)", "FOLDERY (BEZ .git)"
  printf "  %-12s %14s %14s %18s %18s\n", "------------", "--------------", "--------------", "------------------", "------------------"
  n_dep = sort_num(depths_seen, dep_keys)
  for (i = 1; i <= n_dep; i++) {
    d = dep_keys[i]
    lbl = (d == 1) ? "1 (./*)" : sprintf("%d (./**/*)", d)
    printf "  %-12s %14d %14d %18d %18d\n", \
      lbl, depth_files_all[d] + 0, depth_dirs_all[d] + 0, depth_files_work[d] + 0, depth_dirs_work[d] + 0
  }
  print ""

  print "=============================================================================="
  print "6A. TYPY PLIKÓW — ROZSZERZENIA PROSTE (DRZEWO PROJEKTU BEZ .git/)"
  print "=============================================================================="
  printf "  %-26s %8s %8s %14s %12s\n", "ROZSZERZENIE", "SZTUK", "UDZIAŁ", "BAJTÓW", "CZYTELNIE"
  printf "  %-26s %8s %8s %14s %12s\n", "--------------------------", "--------", "--------", "--------------", "------------"
  n_ew = sort_by_count(ext_work_cnt, ew_keys)
  for (i = 1; i <= n_ew; i++) {
    k = ew_keys[i]
    printf "  %-26s %8d %8s %14d %12s\n", \
      k, ext_work_cnt[k], pct(ext_work_cnt[k], work_files_total), ext_work_bytes[k], human_size(ext_work_bytes[k])
  }
  printf "  %-26s %8s %8s %14s %12s\n", "--------------------------", "--------", "--------", "--------------", "------------"
  printf "  %-26s %8d %8s %14d %12s\n", \
    "RAZEM (bez .git/)", work_files_total + 0, pct(work_files_total, work_files_total), work_bytes_total + 0, human_size(work_bytes_total + 0)
  print ""

  print "=============================================================================="
  print "6B. TYPY PLIKÓW — ROZSZERZENIA ZŁOŻONE / PEŁNE KOŃCÓWKI (BEZ .git/)"
  print "=============================================================================="
  printf "  %-26s %8s %8s %14s %12s\n", "KOŃCÓWKA OD 1. KROPKI", "SZTUK", "UDZIAŁ", "BAJTÓW", "CZYTELNIE"
  printf "  %-26s %8s %8s %14s %12s\n", "--------------------------", "--------", "--------", "--------------", "------------"
  n_cw = sort_by_count(cext_work_cnt, cw_keys)
  for (i = 1; i <= n_cw; i++) {
    k = cw_keys[i]
    printf "  %-26s %8d %8s %14d %12s\n", \
      k, cext_work_cnt[k], pct(cext_work_cnt[k], work_files_total), cext_work_bytes[k], human_size(cext_work_bytes[k])
  }
  print ""

  print "=============================================================================="
  print "6C. TYPY PLIKÓW — ROZSZERZENIA PROSTE (CAŁE DRZEWO ŁĄCZNIE Z .git/)"
  print "=============================================================================="
  printf "  %-26s %8s %8s %14s %12s\n", "ROZSZERZENIE", "SZTUK", "UDZIAŁ", "BAJTÓW", "CZYTELNIE"
  printf "  %-26s %8s %8s %14s %12s\n", "--------------------------", "--------", "--------", "--------------", "------------"
  n_ea = sort_by_count(ext_all_cnt, ea_keys)
  for (i = 1; i <= n_ea; i++) {
    k = ea_keys[i]
    printf "  %-26s %8d %8s %14d %12s\n", \
      k, ext_all_cnt[k], pct(ext_all_cnt[k], files_total), ext_all_bytes[k], human_size(ext_all_bytes[k])
  }
  printf "  %-26s %8s %8s %14s %12s\n", "--------------------------", "--------", "--------", "--------------", "------------"
  printf "  %-26s %8d %8s %14d %12s\n", \
    "RAZEM (całość)", files_total + 0, pct(files_total, files_total), bytes_total + 0, human_size(bytes_total + 0)
  print ""

  print "=============================================================================="
  print "7. WYKAZ ELEMENTÓW SZCZEGÓLNYCH POZA .git/ (MAX 100 NA GRUPĘ)"
  print "=============================================================================="
  n_hd = sort_alpha(hidden_dirs_list, hd_keys)
  printf "  Ukryte foldery poza .git/ (%d):\n", n_hd
  if (n_hd == 0) print "    (brak)"
  for (i = 1; i <= n_hd && i <= 100; i++) printf "    %s/\n", hd_keys[i]
  if (n_hd > 100) printf "    ... oraz %d kolejnych\n", n_hd - 100
  print ""

  n_hf = sort_alpha(hidden_files_list, hf_keys)
  printf "  Ukryte pliki (nazwa .* lub w ukrytym folderze) poza .git/ (%d):\n", n_hf
  if (n_hf == 0) print "    (brak)"
  for (i = 1; i <= n_hf && i <= 100; i++) printf "    %s\n", hf_keys[i]
  if (n_hf > 100) printf "    ... oraz %d kolejnych\n", n_hf - 100
  print ""

  n_ne = sort_alpha(noext_visible_list, ne_keys)
  printf "  Jawne pliki bez rozszerzenia (%d):\n", n_ne
  if (n_ne == 0) print "    (brak)"
  for (i = 1; i <= n_ne && i <= 100; i++) printf "    %s\n", ne_keys[i]
  if (n_ne > 100) printf "    ... oraz %d kolejnych\n", n_ne - 100
  print ""

  n_bk = sort_alpha(backup_files_list, bk_keys)
  printf "  Pliki kopii zapasowych (%d):\n", n_bk
  if (n_bk == 0) print "    (brak)"
  for (i = 1; i <= n_bk && i <= 100; i++) printf "    %s\n", bk_keys[i]
  if (n_bk > 100) printf "    ... oraz %d kolejnych\n", n_bk - 100
}
AWK

collect_entries() {
  if find . -mindepth 0 -maxdepth 0 -printf '' >/dev/null 2>&1; then
    find . -mindepth 1 -printf '%y\t%s\t%m\t%p\n'
  elif [ -n "$(find . -mindepth 1 -print -quit 2>/dev/null)" ]; then
    find . -mindepth 1 -print0 | xargs -0 stat -f $'%HT\t%z\t%Lp\t%N' | awk -F '\t' 'BEGIN { OFS = "\t" } {
      t = ($1 == "Directory" ? "d" : ($1 == "Regular File" ? "f" : ($1 == "Symbolic Link" ? "l" : "o")))
      print t, $2, $3, $4
    }'
  fi
}

: > "$out_file"
printf '# source: local (%s)\n# pattern: ./*, ./**/* (pełne drzewo z elementami ukrytymi)\n# generated: %s\n\n' "$sha" "$now" >> "$out_file"

collect_entries | LC_ALL=C awk -f "$awk_script" >> "$out_file"

wc -l -c "$out_file"