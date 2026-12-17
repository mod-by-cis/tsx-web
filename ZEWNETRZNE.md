<!--
  @project-metadata
  Path: ZEWNETRZNE.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# Co silnik woła z zewnątrz

Jawna lista wszystkiego, czego tsx-web używa, a czego nie ma we własnym kodzie. Służy celowi 2 z [CELE.md](./CELE.md): niezależności od środowiska.

Kto dodaje albo usuwa takie wywołanie w kodzie, zmienia też ten plik.

## 1. Funkcje `Deno.…`

To one wiążą silnik ze środowiskiem. Nowe środowisko musi je mieć albo dostać zamienniki.

### Pliki: odczyt

| Funkcja             | Po co                                                 | Gdzie                                                                                                                       |
| ------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `Deno.readTextFile` | ustawienia, `deno.json`, kod i CSS, wynik `tsgo`      | `web/config.ts`, `web/importmap.ts`, `web/style.ts`, `web/loader-with-node.ts`, `web/loader-without-node.ts`, `cli/init.ts` |
| `Deno.readDir`      | szukanie stron, wysp i CSS; kopiowanie `site/static/` | `web/main.tsx`, `web/transpile.ts`, `web/style.ts`, `web/gh-pages.ts`                                                       |
| `Deno.stat`         | czy to plik, czy folder                               | `web/staticfiles.ts`, `web/style.ts`                                                                                        |
| `Deno.open`         | wysyłanie plików statycznych                          | `web/staticfiles.ts`                                                                                                        |

### Pliki: zapis

Przy zwykłym serwerze zapisuje tylko loader bez Node, do katalogu tymczasowego.

| Funkcja              | Po co                                      | Gdzie                                                          |
| -------------------- | ------------------------------------------ | -------------------------------------------------------------- |
| `Deno.writeTextFile` | `dist/`, pliki z `init`, źródła dla `tsgo` | `web/gh-pages.ts`, `web/loader-without-node.ts`, `cli/init.ts` |
| `Deno.mkdir`         | tworzenie folderów                         | `web/gh-pages.ts`, `web/loader-without-node.ts`, `cli/init.ts` |
| `Deno.copyFile`      | `site/static/` → `dist/`                   | `web/gh-pages.ts`                                              |
| `Deno.remove`        | stary `dist/`, katalog tymczasowy          | `web/gh-pages.ts`, `web/loader-without-node.ts`                |
| `Deno.makeTempDir`   | katalog tymczasowy dla `tsgo`              | `web/loader-without-node.ts`                                   |

### Program i system

| Funkcja        | Po co                                                                     | Gdzie                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Deno.args`    | polecenia `init` i `ghpages`                                              | `mod.ts`, `web/main.tsx`                                                                                                                                      |
| `Deno.env.get` | zmienne `PRZELADUJ`, `BAZA`, `TSGO`                                       | `web/refresh.ts`, `web/gh-pages.ts`, `web/loader-without-node.ts`                                                                                             |
| `Deno.cwd`     | folder, w którym uruchomiono `init`                                       | `cli/init.ts`                                                                                                                                                 |
| `Deno.exit`    | koniec po eksporcie albo po złym poleceniu                                | `web/main.tsx`, `cli/command.ts`                                                                                                                              |
| `Deno.Command` | uruchomienie `tsgo`                                                       | `web/loader-without-node.ts`                                                                                                                                  |
| `Deno.errors`  | rozpoznanie błędów `NotFound` i `AlreadyExists` (pliku nie ma / już jest) | `web/config.ts`, `web/importmap.ts`, `web/style.ts`, `web/staticfiles.ts`, `web/transpile.ts`, `web/gh-pages.ts`, `web/loader-without-node.ts`, `cli/init.ts` |

## 2. Umiejętności środowiska

To nie są funkcje `Deno.…`, ale środowisko też musi je mieć.

| Umiejętność                                 | Po co                                               | Gdzie                                          |
| ------------------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| uruchamianie plików `.ts` i `.tsx` wprost   | silnik i strony są w TSX                            | cały silnik i projekt                          |
| `import( … )` z adresem policzonym w kodzie | wczytanie stron i wybranego loadera                 | `web/main.tsx`, `web/loader.ts`                |
| import z `jsr:`                             | paczka i jej zależności                             | `deno.json`, `web/loader-with-node.ts`         |
| import tekstu: `with { type: "text" }`      | CSS silnika i dodatków, szablony                    | `web/style.ts`, `web/extras.ts`, `cli/init.ts` |
| import JSON: `with { type: "json" }`        | numer wersji paczki                                 | `cli/project-files.ts`                         |
| `import.meta.main`                          | rozpoznanie, że paczkę uruchomiono jako polecenie   | `mod.ts`                                       |
| serwer z `export default { fetch }`         | uruchamia go `deno serve`                           | `start.ts` w projekcie                         |
| restart po zmianie pliku: `--watch`         | zadanie `czytaj-pisz`                               | `deno.json` w projekcie                        |
| `prompt`                                    | pytania w `init`                                    | `cli/questions.ts`                             |
| `fetch`, także dla adresów `file:`          | `types/deno.d.ts` w `init`, pliki paczki dla `tsgo` | `cli/init.ts`, `web/loader-without-node.ts`    |
| `caches`                                    | pamięć pobranych plików paczki, praca bez sieci     | `web/loader-without-node.ts`                   |

## 3. Paczki z JSR

| Paczka          | Co wołamy                                     | Po co                                  | Gdzie                                |
| --------------- | --------------------------------------------- | -------------------------------------- | ------------------------------------ |
| `@hono/hono`    | `Hono`: `get`, `notFound`, `request`, `fetch` | kierowanie zapytań do stron            | `web/main.tsx`, `web/staticfiles.ts` |
| `@std/toml`     | `parse`                                       | `ConfigTSXWEB.toml`                    | `web/config.ts`                      |
| `@std/jsonc`    | `parse`                                       | `deno.json`                            | `web/importmap.ts`, `cli/init.ts`    |
| `@deno/loader`  | `Workspace`, `addEntrypoints`, `load`         | TS/TSX → JS, **używa modułów `node:`** | `web/loader-with-node.ts`            |
| `@std/encoding` | `encodeBase64`                                | mapa źródeł                            | `web/loader-with-node.ts`            |

Dwie ostatnie są wczytywane tylko przy `loader = "@deno/loader with node:fs"`.

## 4. Biblioteki podane przez projekt

Podaje je plik `start.ts`. Silnik sam ich nie pobiera.

| Biblioteka                | Co wołamy                       | Po co                        | Gdzie                            |
| ------------------------- | ------------------------------- | ---------------------------- | -------------------------------- |
| `preact`                  | `h`, `createContext`, `hydrate` | budowa stron, ożywianie wysp | `web/preact.ts`, `web/client.ts` |
| `preact-render-to-string` | `renderToString`                | strona → HTML                | `web/main.tsx`                   |
| `highlight.js/lib/common` | `highlight`                     | kolory w Tec, opcjonalnie    | `screen/Tec.render.tsx`          |
| `katex`                   | `renderToString`                | wzory w Tex, opcjonalnie     | `screen/Tex.render.tsx`          |

## 5. Osobne programy

| Program | Po co       | Kiedy                                 | Gdzie                        |
| ------- | ----------- | ------------------------------------- | ---------------------------- |
| `tsgo`  | TS/TSX → JS | przy `loader = "loader without node"` | `web/loader-without-node.ts` |

Docelowo zastąpi go tsx-web loader (cel 1).

## 6. Standard sieciowy

Nie wiążą z Deno: są częścią standardów JavaScriptu i przeglądarek.

- **Na serwerze:** `URL`, `Response`, `ReadableStream`, `TextEncoder`, `TextDecoder`, `crypto.randomUUID`, `console`, `JSON`, `encodeURI`, `encodeURIComponent`,
  `decodeURIComponent`, `import.meta.url`, `Array.fromAsync`, `Object.hasOwn`.
- **W przeglądarce:** `document`, `addEventListener`, `ResizeObserver`, `EventSource`, `location.reload`, `import( … )`, import map.
