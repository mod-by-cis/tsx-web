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

Od pustego folderu do gotowej strony: [Pierwsza strona krok po kroku](https://github.com/mod-by-cis/tsx-web/wiki/Pierwsza-strona) ·
[First site, step by step](https://github.com/mod-by-cis/tsx-web/wiki/First-site). Przykłady z `<canvas>`, three.js i SVG:
[Przykłady ożywiania](https://github.com/mod-by-cis/tsx-web/wiki/Przykłady-ożywiania).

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
deno run -A --reload jsr:@cis/tsx-web@0.1.0-rc.1 init nazwa-projektu
```

`init` pyta o ustawienia i tworzy pliki. Bez nazwy dodaje `tsx-web` do projektu w bieżącym folderze. Niczego nie nadpisuje, a wpisy brakujące w istniejącym `deno.json` wypisuje do
skopiowania.

`init` uruchomione z dysku, np. `deno run -A ../tsx-web/mod.ts init proba`, wpisuje do `deno.json` także `links` ze ścieżką do tej lokalnej paczki. Projekt działa wtedy bez
publikacji w JSR.

## Polecenia w projekcie

- `deno task dev` — serwer do testów: przeładowuje stronę po zmianie pliku, a gdy port 8000 jest zajęty, bierze następny wolny. Błędy pokazuje na stronie: przy starcie i przy
  rysowaniu stronę błędu ze śladem stosu, błąd ożywiania w panelu w rogu, ostrzeżenia z `[dev] warn-only` na żółtym pasku
- `deno task start` — serwer pod stałym adresem: port 8000 albo inny, podany w `deno.json`, np. `deno serve -A --port=80 start.ts`. Zajęty port to błąd
- `deno task ghpages` — eksport statyczny do `dist/`; dla strony pod podadresem ustaw `BASE=/nazwa-repozytorium/`

## Nowsze wersje bibliotek

```sh
deno run -A jsr:@cis/tsx-web outdated
```

Pokazuje, które biblioteki z `deno.json` mają nowszą wersję, także te z `esm.sh`. Niczego nie zmienia. Inny folder podajesz na końcu: `outdated nazwa-projektu`.

## Co mogę zaimportować

```sh
deno run -A jsr:@cis/tsx-web libs
deno run -A jsr:@cis/tsx-web libs signals
```

Wypisuje biblioteki z zestawu tsx-web: co z nich można zaimportować, z opisem, kto tego używa (`engine`, `planned`, `available`) i gotową linią importu. Ze słowem pokazuje tylko te
punkty wejścia, w których nazwie albo opisie ono występuje.

## Nowe pliki

```sh
deno run -A jsr:@cis/tsx-web new page koty/czarne
deno run -A jsr:@cis/tsx-web new hydration web/routes/koty/Licznik
deno run -A jsr:@cis/tsx-web new element code/Karta
deno run -A jsr:@cis/tsx-web new fragment code/Stopka
deno run -A jsr:@cis/tsx-web new layout koty
deno run -A jsr:@cis/tsx-web new state koty
```

Tworzy plik z dobrą końcówką i szkieletem kodu, w folderze projektu. `page`, `layout` i `state` dostają folder trasy w `web/routes/` (`.` to sama `web/routes/`); `hydration`,
`element` i `fragment` dostają ścieżkę pliku bez końcówki, z nazwą wielką literą. Obok powstaje pusty plik `.css`; `--no-css` go pomija. Istniejących plików nie nadpisuje. Szablony
`element`, `fragment` i `hydration` mają eksport `preview`: przykład użycia, który w `deno task dev` pokazuje strona `/__parts` (wszystkie części stron, z podglądem).

## Mapa stron

```sh
deno run -A jsr:@cis/tsx-web routes
```

W folderze projektu wypisuje wszystkie strony: adres, tytuł (w nawiasie domyślny z `ConfigTSXWEB.toml`), miejsce w nawigacji (`guide`), ramy `_layout.tsx` i pliki `_state.ts`,
które obejmują stronę. Wczytuje strony tak jak serwer, ale portu nie otwiera.

## Sprawdzenie projektu

```sh
deno run -A jsr:@cis/tsx-web doctor
```

W folderze projektu robi wszystkie sprawdzenia bez uruchamiania serwera: pliki projektu (`deno.json`, `start.ts`, `ConfigTSXWEB.toml`), biblioteki w porównaniu ze spisem tsx-web,
strony (ramy, `guide`, zasięg `_state.ts`), komponenty ożywiane (czy loader zamienia je na JavaScript) osierocone pliki `.css` i `types/` w porównaniu z paczką. Przy każdym kroku
pisze `ok`, `uwaga` albo `błąd`. Gdy jest błąd, kończy się kodem 1, więc nadaje się do hooka git.

## Typy dla edytora

```sh
deno run -A jsr:@cis/tsx-web fix-types
```

Odświeża `types/` w projekcie plikami typów z paczki (tymi samymi, które daje `init`). Brakujący plik tworzy (`+`), inny niż w paczce zastępuje (`~`), a starą wersję przenosi do
`__to_delete/types/`; taki sam pomija (`=`). Zachowuje końce wierszy starego pliku. Innych plików w `types/` ani `tsconfig.json` nie dotyka.

## Zgodność ze spisem tsx-web

```sh
deno run -A jsr:@cis/tsx-web check-remap
deno run -A jsr:@cis/tsx-web fix-remap
```

`check-remap` porównuje `deno.json` ze spisem bibliotek tsx-web (`mapping/`) i wypisuje brakujące albo inne wiersze; niczego nie zmienia. `fix-remap` je dopisuje i poprawia, a w
`ConfigTSXWEB.toml` dopisuje brakujące nazwy do `browser-imports`. Inne wiersze, np. własne biblioteki, zostają. Inny folder podajesz na końcu.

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
- `[dev]` `warn-only = [ … ]` — tylko w `deno task dev`: sprawdzenia, które zamiast zatrzymać serwer dają ostrzeżenie: `"guide"`, `"state-scope"`, `"libraries"`. `start`, `ghpages`
  i `doctor` dalej się na nich zatrzymują

## Co można importować

- `@cis/tsx-web/routes/guidebar` — `RoutesGuide`: miejsce strony w nawigacji (guidebar)
- `@cis/tsx-web/routes/bindtitle` — `Title`: nagłówek z kotwicą
- `@cis/tsx-web/page/hydration` — `hydrate`: komponent, który ożywa w przeglądarce i reaguje na użytkownika
- `@cis/tsx-web/page/state` — `sessionState`: sygnał zapisany w `sessionStorage`, do pliku `_state.ts`
- `@cis/tsx-web/page/error-boundary` — `ErrorBoundary`: osłona miejsca strony; błąd w środku nie psuje reszty (w `dev` czerwona ramka z komunikatem)
- `@cis/tsx-web/pipes/tec` — `tec`, `tecs`: kod z kolorami
- `@cis/tsx-web/pipes/tex` — `tex`, `texBlock`: wzory

Rura (pipe) to rodzaj makra: dostajesz coś, pisząc coś innego albo opisując to w jakimś języku (np. wzór w LaTeX, który rysuje KaTeX). Zapisuje się ją zawsze jako szablon z tagiem
(tagged template): `` tag`treść` `` albo `` tag( parametry… )`treść` ``, np. `` tec`const x = 1;` ``, `` tec( "ts" )`const x = 1;` ``, `` tex`a^2` ``. Treść jest w dowolnym
wybranym języku, a rura zamienia ją na fragment strony. Komponent z samymi właściwościami to element, nie rura.

Opcjonalne elementy, czyli nowe znaczniki HTML:

- `@cis/tsx-web/elements/table` — `Table`, `Box`, `Row`, `Col`, `repeat`
- `@cis/tsx-web/elements/title` — `TitleSection`, `TitleArticle`

CSS tych części trafia tylko na strony, które ich używają.

Biblioteki z zestawu tsx-web (spis w `mapping/`) `init` wpisuje do `deno.json` także z przedrostkiem `@cis/tsx-web/remap/`, np. `@cis/tsx-web/remap/preact/hooks`,
`@cis/tsx-web/remap/@preact/signals`. Wersje ustala tsx-web; przy starcie silnik sprawdza, czy `deno.json` się z nimi zgadza.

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
