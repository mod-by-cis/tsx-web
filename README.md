<!--
  @project-metadata
  Path: README.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# TSX-WEB

**TSX-WEB to framework do tworzenia stron internetowych w HTML, CSS, TypeScript i Preact, bez etapu budowania.**

Piszesz, zapisujesz plik i od razu widzisz stronę w przeglądarce.

Dokumentacja: [po polsku](https://github.com/mod-by-cis/tsx-web/wiki/Czym-jest-TSX-WEB) · [in English](https://github.com/mod-by-cis/tsx-web/wiki/What-is-TSX-WEB)

## Dla kogo

1. Chcesz coś przedstawić: projekt, dokumentację, pomysł, narzędzie.
2. Wybierasz do tego HTML, CSS, TypeScript i Preact.
3. Nie chcesz ustawiać programów budujących. Strona ma działać od razu po wyjęciu z pudełka, więc wybierasz TSX-WEB.
4. Na końcu wybierasz, w czym go uruchomisz:
   - **Deno** — działa już teraz
   - **Ende** — w przygotowaniu
   - **własne środowisko TSX-WEB (WebAssembly)** — cel projektu, docelowo domyślne

Framework jest w paczce. W projekcie masz tylko swoją stronę, ustawienia i krótki plik startowy.

Dokąd zmierza projekt: [Cele](https://github.com/mod-by-cis/tsx-web/wiki/Cele).

## Nowy projekt

```sh
deno run -A --reload jsr:@cis/tsx-web init nazwa-projektu
```

`init` pyta o ustawienia i tworzy pliki. Bez nazwy dodaje `tsx-web` do projektu w bieżącym folderze. Niczego nie nadpisuje, a wpisy brakujące w istniejącym `deno.json` wypisuje do
skopiowania.

`init` uruchomione z dysku, np. `deno run -A ../tsx-web/mod.ts init proba`, wpisuje do `deno.json` także `links` ze ścieżką do tej lokalnej paczki. Projekt działa wtedy bez
publikacji w JSR.

## Polecenia w projekcie

- `deno task dev` — serwer do testów: przeładowuje stronę po zmianie pliku, a gdy port 8000 jest zajęty, bierze następny wolny
- `deno task start` — serwer pod stałym adresem: port 8000 albo inny, podany w `deno.json`, np. `deno serve -A --port=80 start.ts`. Zajęty port to błąd
- `deno task ghpages` — eksport statyczny do `dist/`; dla strony pod podadresem ustaw `BASE=/nazwa-repozytorium/`

## Nowsze wersje bibliotek

```sh
deno run -A jsr:@cis/tsx-web outdated
```

Pokazuje, które biblioteki z `deno.json` mają nowszą wersję, także te z `esm.sh`. Niczego nie zmienia. Inny folder podajesz na końcu: `outdated nazwa-projektu`.

## Działające serwery

```sh
deno run -A jsr:@cis/tsx-web list
deno run -A jsr:@cis/tsx-web stop 8001
deno run -A jsr:@cis/tsx-web stop all
```

`list` wypisuje działające serwery tsx-web, `stop` zatrzymuje jeden (według portu) albo wszystkie. Innych programów `stop` nie rusza, nawet gdy zajmują podany port.

## Plik startowy

```ts
import { start } from "@cis/tsx-web";
import hljs from "highlight.js/lib/common";
import katex from "katex";
import * as preact from "preact";
import { renderToString } from "preact-render-to-string";

export default await start( import.meta.url, { preact, renderToString, hljs, katex } );
```

Biblioteki z `esm.sh` pobiera projekt i podaje je silnikowi, bo JSR nie pozwala paczkom importować z `https://`.

## ConfigTSXWEB.toml

- `lang` — język strony
- `title` — tytuł strony, która nie eksportuje własnego `title`
- `browser-imports` — biblioteki z `deno.json` dostępne w ożywianych komponentach
- `loader` — czym zamieniać TS/TSX na JS dla przeglądarki:
  - `"@deno/loader with node:fs"` — bez dodatkowych programów, ale używa modułów `node:` wbudowanych w Deno
  - `"loader without node"` — całkowicie bez Node, dla Deno i Ende; wymaga natywnego TypeScriptu 7, szukanego kolejno:
    1. w zmiennej `TSGO` (pełna ścieżka do `tsc` albo `tsgo`)
    2. w rozszerzeniu VS Code [TypeScript (Native Preview)](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview); `init` może je polecić w
       `.vscode/extensions.json`
    3. jako `tsgo` w `PATH`

## Co można importować

- `@cis/tsx-web/routes/guidebar` — `RoutesGuide`: miejsce strony w nawigacji (guidebar)
- `@cis/tsx-web/routes/bindtitle` — `Title`: nagłówek z kotwicą
- `@cis/tsx-web/page/hydration` — `hydrate`: komponent, który ożywa w przeglądarce i reaguje na użytkownika
- `@cis/tsx-web/page/state` — `sessionState`: sygnał zapisany w `sessionStorage`, do pliku `_state.ts`
- `@cis/tsx-web/pipes/tec` — `tec`, `tecs`: kod z kolorami
- `@cis/tsx-web/pipes/tex` — `tex`, `texBlock`: wzory

Opcjonalne elementy, czyli nowe znaczniki HTML:

- `@cis/tsx-web/elements/table` — `Table`, `Box`, `Row`, `Col`, `repeat`
- `@cis/tsx-web/elements/title` — `TitleSection`, `TitleArticle`

CSS tych części trafia tylko na strony, które ich używają.

## Praca nad paczką

Raz po sklonowaniu repozytorium włącz strażnika, który przed każdym commitem sprawdza `deno fmt` i `deno lint`:

```sh
git config core.hooksPath .githooks
```

## Skąd nazwa

Piszesz w plikach **TSX**, a **web** to zarazem strona internetowa i **Web**Assembly.

## Definicje typów

Dzięki plikom z `types/` edytor podpowiada, jakie funkcje istnieją i co przyjmują, z opisami po polsku. Więcej:
[Definicje typów](https://github.com/mod-by-cis/tsx-web/wiki/Definicje-typów).

- `deno.d.ts` — Deno
- `ende.d.ts` — Ende
- `preact.d.ts` — Preact, hooki, JSX i `preact-render-to-string`
- `preact-signals.d.ts` — `@preact/signals-core`, `@preact/signals` i `@preact/signals/utils`

`deno.d.ts` i `ende.d.ts` deklarują to samo, więc w projekcie może być tylko jeden z nich. `init` wybiera go według programu, w którym działa.

Autorami tych definicji są twórcy Deno, Ende i Preacta. Licencja: [MIT](./types/LICENSE-MIT.txt).
