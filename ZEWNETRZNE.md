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

| Funkcja             | Po co                                                 | Gdzie                                                                                                                                                                                    |
| ------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Deno.readTextFile` | ustawienia, `deno.json`, kod i CSS, wynik `tsgo`      | `core/engine/config-project.ts`, `core/engine/config-importmap.ts`, `core/engine/page-styles.ts`, `core/engine/loader-with-node.ts`, `core/engine/loader-without-node.ts`, `cli/init.ts` |
| `Deno.readDir`      | szukanie stron, wysp i CSS; kopiowanie `site/assets/` | `core/engine/server-start.tsx`, `core/engine/client-modules.ts`, `core/engine/page-styles.ts`, `core/engine/server-export.ts`, `core/engine/loader-typescript.ts`                        |
| `Deno.stat`         | czy to plik, czy folder; czy jest TypeScript          | `core/engine/server-assets.ts`, `core/engine/page-styles.ts`, `core/engine/loader-typescript.ts`                                                                                         |
| `Deno.open`         | wysyłanie plików z `site/assets/`                     | `core/engine/server-assets.ts`                                                                                                                                                           |

### Pliki: zapis

Przy zwykłym serwerze zapisuje loader bez Node (do katalogu tymczasowego) i spis działających serwerów (do folderu użytkownika).

| Funkcja                                                                                                                         | Po co                                      | Gdzie                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `Deno.writeTextFile`                                                                                                            | `dist/`, pliki z `init`, źródła dla `tsgo` | `core/engine/server-export.ts`, `core/engine/loader-without-node.ts`, `cli/init.ts` |
| `Deno.mkdir`                                                                                                                    | tworzenie folderów                         | `core/engine/server-export.ts`, `core/engine/loader-without-node.ts`, `cli/init.ts` |
| `Deno.copyFile`                                                                                                                 | `site/assets/` → `dist/`                   | `core/engine/server-export.ts`                                                      |
| `Deno.remove`                                                                                                                   | stary `dist/`, katalog tymczasowy          | `core/engine/server-export.ts`, `core/engine/loader-without-node.ts`                |
| `Deno.makeTempDir`                                                                                                              | katalog tymczasowy dla `tsgo`              | `core/engine/loader-without-node.ts`                                                |
| `Deno.openSync` z `lockSync` / `tryLockSync`, `mkdirSync`, `writeTextFileSync`, `readTextFileSync`, `readDirSync`, `removeSync` | spis działających serwerów                 | `core/common/processes.ts`                                                          |

### Program i system

| Funkcja                 | Po co                                                                                                                                   | Gdzie                                                                                                                                                                                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Deno.args`             | polecenia `init` i `ghpages`                                                                                                            | `mod.ts`, `core/engine/server-start.tsx`                                                                                                                                                                                                                                                                                                             |
| `Deno.env.get`          | zmienne `PRZELADUJ`, `BAZA`, `TSGO`, `USERPROFILE`, `LOCALAPPDATA` albo `HOME`                                                          | `core/engine/server-reload.ts`, `core/engine/server-export.ts`, `core/engine/loader-typescript.ts`, `core/common/processes.ts`                                                                                                                                                                                                                       |
| `Deno.env.set`          | port dla `deno serve` w testach: `DENO_SERVE_ADDRESS` albo `ENDE_SERVE_ADDRESS`                                                         | `core/engine/server-port.ts`                                                                                                                                                                                                                                                                                                                         |
| `Deno.listen`           | sprawdzenie w testach, czy port jest wolny                                                                                              | `core/engine/server-port.ts`                                                                                                                                                                                                                                                                                                                         |
| `Deno.pid`, `Deno.kill` | spis serwerów i polecenie `stop`                                                                                                        | `core/engine/server-process.ts`, `cli/processes.ts`                                                                                                                                                                                                                                                                                                  |
| `Deno.build`            | system i procesor: ścieżki na Windows, program TypeScriptu                                                                              | `cli/local-package.ts`, `core/engine/loader-typescript.ts`, `core/engine/server-process.ts`, `core/common/processes.ts`                                                                                                                                                                                                                              |
| `Deno.cwd`              | folder, w którym uruchomiono `init`                                                                                                     | `cli/init.ts`, `cli/processes.ts`                                                                                                                                                                                                                                                                                                                    |
| `Deno.exit`             | koniec po eksporcie albo po złym poleceniu                                                                                              | `core/engine/server-start.tsx`, `cli/command.ts`, `cli/processes.ts`, `mod.ts`                                                                                                                                                                                                                                                                       |
| `Deno.Command`          | uruchomienie `tsgo`                                                                                                                     | `core/engine/loader-without-node.ts`                                                                                                                                                                                                                                                                                                                 |
| `Deno.errors`           | rozpoznanie błędów `NotFound` i `AlreadyExists` (pliku nie ma / już jest), `AddrInUse` i `PermissionDenied` (port zajęty / zastrzeżony) | `core/engine/config-project.ts`, `core/engine/config-importmap.ts`, `core/engine/page-styles.ts`, `core/engine/server-assets.ts`, `core/engine/client-modules.ts`, `core/engine/server-export.ts`, `core/engine/loader-without-node.ts`, `cli/init.ts`, `core/engine/loader-typescript.ts`, `core/engine/server-port.ts`, `core/common/processes.ts` |

## 2. Umiejętności środowiska

To nie są funkcje `Deno.…`, ale środowisko też musi je mieć.

| Umiejętność                                 | Po co                                              | Gdzie                                                                         |
| ------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| uruchamianie plików `.ts` i `.tsx` wprost   | silnik i strony są w TSX                           | cały silnik i projekt                                                         |
| `import( … )` z adresem policzonym w kodzie | wczytanie stron i wybranego loadera                | `core/engine/server-start.tsx`, `core/engine/loader-select.ts`                |
| import z `jsr:`                             | paczka i jej zależności                            | `deno.json`, `core/engine/loader-with-node.ts`                                |
| import tekstu: `with { type: "text" }`      | CSS silnika i dodatków, szablony                   | `core/engine/page-styles.ts`, `core/engine/addons-registry.ts`, `cli/init.ts` |
| import JSON: `with { type: "json" }`        | numer wersji paczki                                | `cli/project-files.ts`                                                        |
| `import.meta.main`                          | rozpoznanie, że paczkę uruchomiono jako polecenie  | `mod.ts`                                                                      |
| serwer z `export default { fetch }`         | uruchamia go `deno serve`                          | `start.ts` w projekcie                                                        |
| restart po zmianie pliku: `--watch`         | zadanie `czytaj-pisz`                              | `deno.json` w projekcie                                                       |
| `prompt`                                    | pytania w `init`                                   | `cli/questions.ts`                                                            |
| `fetch`, także dla adresów `file:`          | pliki z `types/` w `init`, pliki paczki dla `tsgo` | `cli/init.ts`, `core/engine/loader-without-node.ts`                           |
| `caches`                                    | pamięć pobranych plików paczki, praca bez sieci    | `core/engine/loader-without-node.ts`                                          |

## 3. Paczki z JSR

| Paczka          | Co wołamy                                     | Po co                                  | Gdzie                                                          |
| --------------- | --------------------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| `@hono/hono`    | `Hono`: `get`, `notFound`, `request`, `fetch` | kierowanie zapytań do stron            | `core/engine/server-start.tsx`, `core/engine/server-assets.ts` |
| `@std/toml`     | `parse`                                       | `ConfigTSXWEB.toml`                    | `core/engine/config-project.ts`                                |
| `@std/jsonc`    | `parse`                                       | `deno.json`                            | `core/engine/config-importmap.ts`, `cli/init.ts`               |
| `@deno/loader`  | `Workspace`, `addEntrypoints`, `load`         | TS/TSX → JS, **używa modułów `node:`** | `core/engine/loader-with-node.ts`                              |
| `@std/encoding` | `encodeBase64`                                | mapa źródeł                            | `core/engine/loader-with-node.ts`                              |

Dwie ostatnie są wczytywane tylko przy `loader = "@deno/loader with node:fs"`.

## 4. Biblioteki podane przez projekt

Podaje je plik `start.ts`. Silnik sam ich nie pobiera.

| Biblioteka                | Co wołamy                       | Po co                        | Gdzie                                                           |
| ------------------------- | ------------------------------- | ---------------------------- | --------------------------------------------------------------- |
| `preact`                  | `h`, `createContext`, `hydrate` | budowa stron, ożywianie wysp | `core/engine/preact-bridge.ts`, `core/engine/client-hydrate.ts` |
| `preact-render-to-string` | `renderToString`                | strona → HTML                | `core/engine/server-start.tsx`                                  |
| `highlight.js/lib/common` | `highlight`                     | kolory w Tec, opcjonalnie    | `core/addons/Tec.render.tsx`                                    |
| `katex`                   | `renderToString`                | wzory w Tex, opcjonalnie     | `core/addons/Tex.render.tsx`                                    |

## 5. Osobne programy

| Program                       | Po co       | Kiedy                                 | Gdzie                                |
| ----------------------------- | ----------- | ------------------------------------- | ------------------------------------ |
| TypeScript 7 (`tsc` / `tsgo`) | TS/TSX → JS | przy `loader = "loader without node"` | `core/engine/loader-without-node.ts` |

Gdzie go szuka: `TSGO`, rozszerzenie VS Code TypeScriptTeam.native-preview, `PATH`. Docelowo zastąpi go tsx-web loader (cel 1).

## 6. Standard sieciowy

Nie wiążą z Deno: są częścią standardów JavaScriptu i przeglądarek.

- **Na serwerze:** `URL`, `Response`, `ReadableStream`, `TextEncoder`, `TextDecoder`, `crypto.randomUUID`, `console`, `JSON`, `encodeURI`, `encodeURIComponent`,
  `decodeURIComponent`, `import.meta.url`, `Array.fromAsync`, `Object.hasOwn`.
- **W przeglądarce:** `document`, `addEventListener`, `ResizeObserver`, `EventSource`, `location.reload`, `import( … )`, import map.
