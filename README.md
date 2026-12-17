<!--
  @project-metadata
  Path: README.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# tsx-web

Nazwa: piszesz w plikach **TSX**, a **web** to zarazem **Web**Assembly i strona internetowa.

Silnik stron w TSX (Preact, Hono) dla Deno. Silnik jest w paczce. W projekcie są tylko Twoja strona, ustawienia i krótki plik startowy.

Dokąd zmierza projekt: [CELE.md](./CELE.md).

## Nowy projekt

```sh
deno run -A --reload jsr:@cis/tsx-web init nazwa-projektu
```

`init` pyta o ustawienia i tworzy pliki. Bez nazwy dodaje `tsx-web` do projektu w bieżącym folderze. Niczego nie nadpisuje, a wpisy brakujące w istniejącym `deno.json` wypisuje do
skopiowania.

`init` uruchomione z dysku, np. `deno run -A ../tsx-web/mod.ts init proba`, wpisuje do `deno.json` także `links` ze ścieżką do tej lokalnej paczki. Projekt działa wtedy bez
publikacji w JSR.

## Polecenia w projekcie

- `deno task czytaj-pisz` — serwer, który przeładowuje stronę po zmianie pliku
- `deno task czytaj` — sam serwer
- `deno task ghpages` — eksport statyczny do `dist/`; dla strony pod podadresem ustaw `BAZA=/nazwa-repozytorium/`

## Plik startowy

```ts
import { start } from "@cis/tsx-web";
import * as preact from "preact";
import { renderToString } from "preact-render-to-string";

export default await start( import.meta.url, { preact, renderToString } );
```

Biblioteki z `esm.sh` pobiera projekt i podaje je silnikowi, bo JSR nie pozwala paczkom importować z `https://`.

## ConfigTSXWEB.toml

- `jezyk` — język strony
- `tytul` — tytuł strony, która nie eksportuje własnego `tytul`
- `przegladarka` — biblioteki z `deno.json` dostępne w wyspach
- `loader` — czym zamieniać TS/TSX na JS dla przeglądarki:
  - `"@deno/loader with node:fs"` — bez dodatkowych programów, ale używa modułów `node:` wbudowanych w Deno
  - `"loader without node"` — całkowicie bez Node, dla Deno i Ende; wymaga programu `tsgo` (w `PATH` albo pełna ścieżka w zmiennej `TSGO`)

## Co można importować

- `@cis/tsx-web/guidebar` — `RoutesGuide`: miejsce strony w nawigacji (guidebar)
- `@cis/tsx-web/island` — `island`: wyspa, czyli komponent działający w przeglądarce
- `@cis/tsx-web/table` — `Table`, `Box`, `Row`, `Col`, `powtorz`
- `@cis/tsx-web/title` — `Title`, `TitleSection`, `TitleArticle`
- `@cis/tsx-web/tec` — `tec`, `tecs`: kod z kolorami. Plik startowy musi podać `hljs` z `highlight.js/lib/common`
- `@cis/tsx-web/tex` — `tex`, `texBlok`: wzory. Plik startowy musi podać `katex`

CSS dodatku trafia tylko na strony, które go używają.

## Pochodzenie

Pliki w `types/` zawierają cudze deklaracje typów z opisami po polsku. Wszystkie na licencji MIT: [types/LICENSE-MIT.txt](./types/LICENSE-MIT.txt).

- `deno.d.ts` — Deno
- `ende.d.ts` — Ende
- `preact.d.ts` — Preact, hooki, JSX i `preact-render-to-string`
- `preact-signals.d.ts` — `@preact/signals-core`, `@preact/signals` i `@preact/signals/utils`

`deno.d.ts` i `ende.d.ts` deklarują to samo, więc w projekcie może być tylko jeden z nich. `init` wybiera go według programu, w którym działa.
