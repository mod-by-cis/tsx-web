#!/usr/bin/env sh
# @project-metadata
# @path ./scripts/bump-pub.sh
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description sh: podnosi wersję w deno.jsonc według grupy (X.Y.Z, alpha, beta, rc) i sprawdza stan przed publikacją.

set -eu

action="bump"
dry_run=0

for arg in "$@"; do
  case "$arg" in
    bump|next|check) action="$arg" ;;
    --dry-run) dry_run=1 ;;
    -h|--help)
      cat <<'EOF'
Użycie: bump-pub.sh [bump|next|check] [--dry-run]
  bump       podnosi ostatnią liczbę w bieżącej grupie (domyślnie)
  next       zamyka bieżący etap i przechodzi do kolejnego
  check      wypisuje bieżącą wersję, grupę oraz docelowe wersje bez zmian
  --dry-run  waliduje wszystko i pokazuje plan bez edycji, commita, tagu i pusha
EOF
      exit 0
      ;;
    *)
      printf 'Nieznany argument: %s\n' "$arg" >&2
      exit 1
      ;;
  esac
done

if [ -f "deno.jsonc" ]; then
  cfg_file="deno.jsonc"
elif [ -f "deno.json" ]; then
  cfg_file="deno.json"
else
  printf 'Brak deno.jsonc ani deno.json w bieżącym katalogu.\n' >&2
  exit 1
fi

need_restore=0
backup_file=""
tmp_dir=""
current_ver=""

cleanup() {
  if [ "$need_restore" -eq 1 ] && [ -n "$backup_file" ] && [ -f "$backup_file" ]; then
    cp "$backup_file" "$cfg_file"
    printf 'Przywrócono %s do wersji %s.\n' "$cfg_file" "$current_ver" >&2
  fi
  if [ -n "$tmp_dir" ] && [ -d "$tmp_dir" ]; then
    rm -rf "$tmp_dir"
  fi
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

tmp_dir="$(mktemp -d)"
tmp_js="$tmp_dir/bump.mjs"
backup_file="$tmp_dir/config.bak"

cat <<'EOF' > "$tmp_js"
const file = Deno.env.get("BUMP_FILE") ?? "";
const mode = Deno.env.get("BUMP_ACTION") ?? "";
const setValue = Deno.env.get("BUMP_VALUE") ?? "";

const fail = (msg) => {
  console.error(msg);
  Deno.exit(1);
};

const rawBytes = Deno.readFileSync(file);
const hasBom = rawBytes.length >= 3 && rawBytes[0] === 0xef && rawBytes[1] === 0xbb && rawBytes[2] === 0xbf;
const raw = new TextDecoder("utf-8", { ignoreBOM: true }).decode(hasBom ? rawBytes.subarray(3) : rawBytes);

function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i + 2);
      i = nl === -1 ? src.length : nl + 1;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end === -1) fail("Niedomknięty komentarz blokowy /* ... */ w JSONC.");
      i = end + 2;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < src.length) {
        const c = src[j];
        if (c === "\\") {
          j += 2;
          continue;
        }
        if (c === '"') break;
        j++;
      }
      if (j >= src.length) fail("Niedomknięty napis w JSONC.");
      const end = j + 1;
      const value = JSON.parse(src.slice(i, end));
      tokens.push({ kind: "string", value, start: i, end });
      i = end;
      continue;
    }
    if (ch === "{" || ch === "}" || ch === "[" || ch === "]" || ch === ":" || ch === ",") {
      tokens.push({ kind: ch, value: null, start: i, end: i + 1 });
      i++;
      continue;
    }
    let j = i;
    while (j < src.length && !/[\s{}\[\]:,"/]/u.test(src[j])) j++;
    if (j === i) fail(`Nieoczekiwany znak "${ch}" na pozycji ${i} w JSONC.`);
    tokens.push({ kind: "atom", value: null, start: i, end: j });
    i = j;
  }
  return tokens;
}

function findRootVersionToken(src) {
  const tokens = tokenize(src);
  if (tokens.length === 0 || tokens[0].kind !== "{") {
    fail("Plik konfiguracyjny nie zaczyna się od obiektu { ... }.");
  }
  let found = null;
  let idx = 1;
  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok.kind === "}") break;
    if (tok.kind !== "string" || !tokens[idx + 1] || tokens[idx + 1].kind !== ":") {
      fail("Nieprawidłowa składnia na poziomie głównym JSONC.");
    }
    const key = tok.value;
    const valIdx = idx + 2;
    const valTok = tokens[valIdx];
    if (!valTok) fail(`Brak wartości dla klucza "${key}".`);
    if (key === "version") {
      if (valTok.kind !== "string") fail('Pole "version" musi być napisem.');
      if (found !== null) fail('Zduplikowane pole "version" w pliku.');
      found = valTok;
    }
    idx = valIdx;
    if (valTok.kind === "{" || valTok.kind === "[") {
      let depth = 1;
      idx++;
      while (idx < tokens.length && depth > 0) {
        const k = tokens[idx].kind;
        if (k === "{" || k === "[") depth++;
        else if (k === "}" || k === "]") depth--;
        idx++;
      }
      if (depth !== 0) fail("Niedomknięty nawias w JSONC.");
    } else {
      idx++;
    }
    if (tokens[idx] && tokens[idx].kind === ",") idx++;
  }
  if (!tokens[idx] || tokens[idx].kind !== "}") {
    fail("Brak zamykającego } na końcu obiektu głównego w JSONC.");
  }
  if (found === null) fail('Brak pola "version" na poziomie głównym pliku.');
  return found;
}

const verToken = findRootVersionToken(raw);
const current = verToken.value;

if (mode === "set") {
  const updated = raw.slice(0, verToken.start) + JSON.stringify(setValue) + raw.slice(verToken.end);
  const encoded = new TextEncoder().encode(updated);
  if (hasBom) {
    const out = new Uint8Array(3 + encoded.length);
    out[0] = 0xef;
    out[1] = 0xbb;
    out[2] = 0xbf;
    out.set(encoded, 3);
    Deno.writeFileSync(file, out);
  } else {
    Deno.writeFileSync(file, encoded);
  }
  Deno.exit(0);
}

const stableMatch = current.match(/^([0-9]+)\.([0-9]+)\.([0-9]+)$/);
const preMatch = current.match(/^([0-9]+)\.([0-9]+)\.([0-9]+)-(alpha|beta|rc)\.([0-9]+)$/);

let group = "";
let bumped = "";
let next = "";

if (stableMatch) {
  const [, maj, min, pat] = stableMatch;
  const nextPat = BigInt(pat) + 1n;
  group = "wydanie główne";
  bumped = `${maj}.${min}.${nextPat}`;
  next = `${maj}.${min}.${nextPat}-alpha.1`;
} else if (preMatch) {
  const [, maj, min, pat, stage, num] = preMatch;
  const nextNum = BigInt(num) + 1n;
  bumped = `${maj}.${min}.${pat}-${stage}.${nextNum}`;
  if (stage === "alpha") {
    group = "wydanie koncepcyjne (duże zmiany)";
    next = `${maj}.${min}.${pat}-beta.1`;
  } else if (stage === "beta") {
    group = "wydanie wstępne";
    next = `${maj}.${min}.${pat}-rc.1`;
  } else {
    group = "wydanie z szlifami i dokumentacją częściową";
    next = `${maj}.${min}.${pat}`;
  }
} else {
  fail(`Nieprawidłowy format wersji "${current}". Oczekiwano: [0-9]+.[0-9]+.[0-9]+(-(?:alpha|beta|rc).[0-9]+)?`);
}

console.log(current);
console.log(group);
console.log(bumped);
console.log(next);
EOF

CR="$(printf '\r')"
strip_cr() { printf '%s' "${1%$CR}"; }

info_out="$(BUMP_FILE="$cfg_file" BUMP_ACTION="info" deno run --no-config --no-lock --allow-read="$cfg_file" --allow-env=BUMP_FILE,BUMP_ACTION,BUMP_VALUE "$tmp_js")"

current_ver="$(strip_cr "$(printf '%s\n' "$info_out" | sed -n '1p')")"
group_label="$(strip_cr "$(printf '%s\n' "$info_out" | sed -n '2p')")"
bump_ver="$(strip_cr "$(printf '%s\n' "$info_out" | sed -n '3p')")"
next_ver="$(strip_cr "$(printf '%s\n' "$info_out" | sed -n '4p')")"

printf 'Plik:    %s\n' "$cfg_file"
printf 'Wersja:  %s (%s)\n' "$current_ver" "$group_label"
printf 'bump ->  %s\n' "$bump_ver"
printf 'next ->  %s\n' "$next_ver"

if [ "$action" = "check" ]; then
  exit 0
fi

target_ver="$bump_ver"
if [ "$action" = "next" ]; then
  target_ver="$next_ver"
fi

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || {
  printf 'To nie jest repozytorium Git.\n' >&2
  exit 1
}

branch="$(strip_cr "$(git branch --show-current)")"
if [ "$branch" != "main" ]; then
  printf 'Obecna gałąź to "%s". publish.yml wymaga, aby tag leżał na main.\n' "$branch" >&2
  exit 1
fi

if git rev-parse -q --verify "refs/tags/$target_ver" >/dev/null 2>&1; then
  printf 'Tag "%s" już istnieje lokalnie.\n' "$target_ver" >&2
  exit 1
fi

if [ "$dry_run" -eq 1 ]; then
  printf '\n[dry-run] Plan dla %s -> %s:\n' "$current_ver" "$target_ver"
  printf '  1. deno fmt\n'
  [ -f "mod.ts" ] && printf '  2. deno check mod.ts\n'
  printf '  3. deno lint\n'
  printf '  4. %s: version -> "%s"\n' "$cfg_file" "$target_ver"
  printf '  5. deno publish --dry-run --allow-dirty\n'
  printf '  6. git add -A\n'
  printf '  7. git commit --allow-empty -m "%s"\n' "$target_ver"
  printf '  8. git tag -a "%s" -m "%s"\n' "$target_ver" "$target_ver"
  printf '  9. git push --follow-tags origin "%s"\n' "$branch"
  exit 0
fi

deno fmt
if [ -f "mod.ts" ]; then
  deno check mod.ts
fi
deno lint

cp "$cfg_file" "$backup_file"
BUMP_FILE="$cfg_file" BUMP_ACTION="set" BUMP_VALUE="$target_ver" deno run --no-config --no-lock --allow-read="$cfg_file" --allow-write="$cfg_file" --allow-env=BUMP_FILE,BUMP_ACTION,BUMP_VALUE "$tmp_js"
need_restore=1

deno publish --dry-run --allow-dirty

git add -A
git commit --allow-empty -m "$target_ver"
need_restore=0

git tag -a "$target_ver" -m "$target_ver"
git push --follow-tags origin "$branch"

printf '\nGotowe: wypchnięto commit i tag %s na origin/%s.\n' "$target_ver" "$branch"