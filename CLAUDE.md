<!--
  @project-metadata
  Path: CLAUDE.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# Struktura TSX-WEB

Plik dla Claude. Przeczytaj go przed każdą pracą w tym repozytorium.

Opisuje strukturę ustaloną przez autora: co jest na co.

## Stan

Struktura jest **wdrożona** w kodzie 17 grudnia 2026; projekt użytkownika (`web/`, końcówki, `_layout`, `_state`) 18 grudnia 2026. Każdą następną zmianę układu najpierw ustal z
autorem i zapisz tutaj, dopiero potem zmieniaj kod.

## Zasady

- Nazwy plików i zmiennych są po angielsku.
- Wszystkie komentarze są po polsku.
- Jeśli użytkownik czegoś nie importuje, nazwa opisowa nie jest zła, nawet długa: `partial-hydration-runtime.ts`.
- Identyfikatory w kodzie (zmienne, stałe, funkcje, klasy, typy, przestrzenie nazw) są po angielsku, także te, które wpisuje użytkownik: `title` (dawniej `tytul`), `repeat`
  (`powtorz`), `texBlock` (`texBlok`), `<Tec block>` (`blok`).
- Zadania projektu: `deno task start` (dawniej `czytaj`), `deno task dev` (`czytaj-pisz`), `deno task ghpages`. Zmienne środowiska: `RELOAD` (dawniej `PRZELADUJ`), `BASE` (`BAZA`).
- Wersja paczki: beta (`0.1.0-beta.1`).
- Najpierw wyjaśnij, co i dlaczego chcesz zmienić. Dopiero potem zmieniaj.
- Wpisuj tu tylko to, co ustalił autor. Własnych pomysłów nie dopisuj.
- Gdy nie wiadomo, gdzie coś ma leżeć, zapytaj. Nie zgaduj.
- Na razie proponuj tylko to, co zadziała po eksporcie na GitHub Pages: bez serwera (np. bez `_middleware`, tras zwracających JSON, stanu na serwerze).

## Struktura

### Foldery główne

| Folder       | Na co                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `.githooks/` | skrypty, które Git uruchamia sam; `pre-commit` sprawdza format i błędy przed commitem                       |
| `book/`      | dokumentacja w formie GitHub Wiki; osobne repozytorium Git                                                  |
| `types/`     | tylko pliki `.d.ts`, czyli definicje typów dla edytora                                                      |
| `templates/` | pliki, które `init` kopiuje do nowego projektu                                                              |
| `cli/`       | **ważne:** używanie silnika, interakcje z użytkownikiem, praca nad stroną (dev) itp.; nie działanie silnika |
| `elements/`  | elementy: opcjonalne **standardowe, uniwersalne** rozszerzenia HTML (nowe znaczniki);                       |
| `core/`      | **ważne:** tylko to, bez czego silnik nie może się obejść; podzielone na foldery                            |

### `core/`

```
core/
  server/    start.tsx          uruchamia serwer
             assets.ts          podaje obrazy, czcionki, style
  routes/    guidebar.tsx       nawigacja
             anchors.ts         kotwice nagłówków
             bindtitle.tsx      sam Title
             not-found.tsx      strona 404 z mapą stron
             layouts.ts         szuka ram _layout.tsx strony
             state-scope.ts     pilnuje, by strona używała tylko _state.ts ze swojej gałęzi
  page/      shell.tsx          szkielet strony HTML
             styles.ts          zbiera CSS strony
             sticky-bars.ts     mierzy przyklejone paski
             class-names.ts     łączy klasy CSS (dawniej cx.ts)
             hydration.ts       hydrate: komponent, który ma ożyć w przeglądarce
             partial-hydration-runtime.ts   ożywia te komponenty w przeglądarce
             state.ts           sessionState: sygnał zapisany w sessionStorage
             error-boundary.ts  granica błędów wokół każdego ożywianego komponentu
             code-text.ts       tekst modułu bez komentarzy i szablonów `…` — do szukania importów
             parts.ts           części paczki i ich style; elementy zgłasza mod.ts
  pipes/     Tec.pipe, Tex.pipe nie są opcjonalne, są zawsze
             libraries.ts       highlight.js i KaTeX podane przez projekt
  config/    project.ts         czyta ConfigTSXWEB.toml
             importmap.ts       adresy bibliotek dla przeglądarki
  paths/     project.ts         gdzie leży projekt
             package.ts         gdzie leży paczka
  loader/    select, typescript, with-node, without-node
             partial-hydration-modules.ts   przygotowuje ich kod dla przeglądarki
  preact/    bridge.ts          Preact podany przez projekt
             types.ts           jego typy
```

Foldery dzielimy według tego, **czym się coś zajmuje**, a nie na klienta i serwer. Dlatego kod z przeglądarki nie ma osobnego folderu.

Słowa `island` nie używamy; mówimy o ożywianiu (hydration).

### `cli/`

```
cli/
  command.ts                    rozpoznaje polecenie
  init/      init, questions, project-files, local-package, git
  dev/       port.ts            wolny port do testów
             reload.ts          przeładowanie strony
  servers/   commands.ts        list i stop
             register.ts        spis działających serwerów (dawniej processes.ts)
             sign-in.ts         wpisuje serwer do spisu
  outdated.ts                   które biblioteki projektu mają nowszą wersję
  export.ts                     zapis strony do dist/ (ghpages)
  bilingual.ts                  komunikaty EN i PL (dawniej core/common/messages.ts)
```

`core/` nie bierze nic z `cli/` ani z `elements/`. Wszystko łączy `mod.ts`: tu jest `start`. Loader wypisuje swój jeden błąd w obu językach sam.

### `elements/` (dawniej `widget/`)

Leży w folderze głównym. To coś jak `std`, tylko dla tsx-web; elementów będzie więcej.

Elementy rozszerzają HTML: to nowe znaczniki, np. `<Table>`. **Opcjonalne**, bez przymusu. Należą tu także `TitleSection` i `TitleArticle`, które używają `bindtitle`.

Nowy element trzeba dopisać w `elements/parts.ts` (stała `ELEMENTS`) i w `exports` w `deno.json`.

### Adresy importu

| Dawniej                 | Teraz                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `@cis/tsx-web/guidebar` | `@cis/tsx-web/routes/guidebar`                                                                                 |
| `@cis/tsx-web/title`    | `@cis/tsx-web/routes/bindtitle` (sam `Title`) i `@cis/tsx-web/elements/title` (`TitleSection`, `TitleArticle`) |
| `@cis/tsx-web/table`    | `@cis/tsx-web/elements/table`                                                                                  |
| `@cis/tsx-web/tec`      | `@cis/tsx-web/pipes/tec`                                                                                       |
| `@cis/tsx-web/tex`      | `@cis/tsx-web/pipes/tex`                                                                                       |
| `@cis/tsx-web/island`   | `@cis/tsx-web/page/hydration` (`hydrate` zamiast `island`)                                                     |

### Projekt użytkownika

Tak silnik rozpoznaje pliki w projekcie. Ścieżki liczone od katalogu pliku startowego.

Foldery stałe (dawniej `site/`):

- `web/routes/**/index.tsx` — strona; folder to adres
- `web/routes/**/index.css` — CSS tylko tej strony, warstwa `route`
- `web/routes/**/_layout.tsx` i `_layout.css` — rama tej strony i stron pod nią; ramy zagnieżdżają się od `web/routes/_layout.tsx` w głąb; warstwa `layout`
- `web/routes/**/_state.ts` — stan tej strony i stron pod nią (`sessionState` z `@cis/tsx-web/page/state`, zapis w `sessionStorage`); strona spoza gałęzi nie może go użyć
- folder w `web/routes/` zaczynający się od `_` nie jest adresem
- `web/assets/` — pliki podawane bez zmian; `web/assets/styles.css` dołączany do każdej strony, poza warstwami

Części leżą, gdzie chce użytkownik: w dowolnym miejscu katalogu projektu, poza `web/assets/`. Silnik znajduje je przez importy stron i ram, a rozpoznaje po końcówce nazwy:

- `**/*.hydration.{css|tsx}` — ożywiany komponent (dawniej `site/client/`); warstwa `element`
- `**/*.element.{css|tsx}`, `**/*.elements.{css|tsx}` — elementy, czyli rozszerzenia HTML (dawniej `site/widget/**/*.widget(s)`); warstwa `element`
- `**/*.pipe.{css|tsx}`, `**/*.pipes.{css|tsx}` — dawniej `site/screen/**/*.render(s)`; warstwa `element`
- `**/*.fragment.{css|tsx}`, `**/*.fragments.{css|tsx}` — zastępują dawne `site/layout/**/*.section(s)`; warstwa `fragment`

Kolejność CSS, od najsłabszego do najsilniejszego (przy sporze wygrywa dalszy):

1. `@layer shell`: `core/page/shell.css` i `core/routes/guidebar.css` z paczki
2. `@layer element` (dawniej `widget`): `*.element(s).css`, `*.hydration.css`, `*.pipe(s).css` oraz CSS `Tec`, `Tex`, `Title` i elementów z paczki
3. `@layer fragment`: `*.fragment(s).css`
4. `@layer layout`: `web/routes/**/_layout.css`, od zewnętrznej ramy do wewnętrznej
5. `@layer route`: `web/routes/**/index.css`, tylko jedna strona
6. bez warstwy: `web/assets/styles.css`, na każdej stronie i ponad wszystkim

### `init`

Pyta o: tytuł, język, „bez Node i npm” (domyślnie tak), `.vscode/extensions.json`, `types/`, `git init`, `.gitattributes`, `.gitignore`, `.githooks/` (te cztery domyślnie tak) i
`vendor` (domyślnie nie).

- „bez Node i npm”: `loader without node` i `"nodeModulesDir": "none"`; strażnik dodatkowo odrzuca `package.json` oraz importy `npm:` i `node:`
- szablony: `templates/gitattributes.txt`, `gitignore.txt`, `githooks-pre-commit.sh`, `githooks-no-npm.sh`
- `deno.json` projektu dostaje styl `fmt` paczki, bo w nim są napisane pliki z `init`

### Biblioteki dla `Tec` i `Tex`

highlight.js i KaTeX na razie podaje projekt: `init` wpisuje je do każdego nowego projektu i już o nie nie pyta.

### `ConfigTSXWEB.toml`

Klucze są po angielsku, komentarze po polsku: `lang` (dawniej `jezyk`), `title` (`tytul`), `browser-imports` (`przegladarka`), `loader`.

## W puli dyskusji

Niezatwierdzone. Nie traktuj tego jak ustaleń.

- klucz w `ConfigTSXWEB.toml`: `browser-imports` czy `client-imports`
- zmienne w adresie, np. folder `web/routes/koty/[imie]/`; autor wróci do tego tematu
- plik generowany przez silnik (np. `tsx-web.gen.ts`) z listą tras i części; dopiero dla środowiska WASM, jeśli okaże się potrzebny
- nazwy klas CSS i atrybutów `data-…` są jeszcze po polsku (np. `guidebar-belka`, `data-listwa="gora"`, `tec-blok`)
