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
- Wersja paczki: `0.1.3-beta.1`. `CLAUDE.md` nie trafia do JSR (`publish.exclude` w `deno.jsonc`).
- Biblioteki z esm.sh ustala tsx-web: karty w `mapping/` (źródło: pole `exports` z package.json każdej paczki). `init` wpisuje z nich `imports` i `browser-imports`; każdy wiersz ma
  bliźniaka z przedrostkiem `@cis/tsx-web/remap/`. Paczka nie może eksportować niczego pod `./remap/`. Przy starcie `core/config/library-versions.ts` porównuje `deno.jsonc`
  projektu z kartami: inny adres zatrzymuje start, brak wiersza daje ostrzeżenie.
- Biblioteki z esm.sh mają dopisek `?external=…`, żeby każda (zwłaszcza Preact) była w jednym egzemplarzu.
- Najpierw wyjaśnij, co i dlaczego chcesz zmienić. Dopiero potem zmieniaj.
- Wpisuj tu tylko to, co ustalił autor. Własnych pomysłów nie dopisuj.
- Gdy nie wiadomo, gdzie coś ma leżeć, zapytaj. Nie zgaduj.
- Na razie proponuj tylko to, co zadziała po eksporcie na GitHub Pages: bez serwera (np. bez `_middleware`, tras zwracających JSON, stanu na serwerze).

## Struktura

### Foldery główne

| Folder       | Na co                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| `.githooks/` | skrypty, które Git uruchamia sam; `pre-commit` sprawdza format i błędy przed commitem                          |
| `book/`      | dokumentacja w formie GitHub Wiki; osobne repozytorium Git                                                     |
| `types/`     | definicje typów dla edytora jako `.d.ts.txt`; `init` zapisuje je w projekcie jako `.d.ts`                      |
| `templates/` | pliki, które `init` kopiuje do nowego projektu; kod tylko jako `.txt` (JSR przerabia publikowane `.ts`/`.tsx`) |
| `cli/`       | **ważne:** używanie silnika, interakcje z użytkownikiem, praca nad stroną (dev) itp.; nie działanie silnika    |
| `elements/`  | elementy: opcjonalne **standardowe, uniwersalne** rozszerzenia HTML (nowe znaczniki);                          |
| `core/`      | **ważne:** tylko to, bez czego silnik nie może się obejść; podzielone na foldery                               |
| `mapping/`   | spis bibliotek z esm.sh (karty: wersja, wiersze `imports`, punkty wejścia, kto używa) — dane, nie importy      |

### `core/`

```
core/
  server/    mode.ts            tryb dev (setDevMode z mod.ts, z RELOAD); start, ghpages, routes, doctor zawsze ściśle
             start.tsx          loadPages wczytuje strony, ramy i nawigację (checkVersions=false dla doctor); createEngine na tym buduje serwer
             assets.ts          podaje obrazy, czcionki, style
  routes/    guidebar.tsx       nawigacja
             anchors.ts         kotwice nagłówków
             bindtitle.tsx      sam Title
             not-found.tsx      strona 404 z mapą stron
             parts-overview.tsx strona /__parts (tylko dev): części z grafów stron i podgląd z eksportu `preview`
             branch-files.ts    pliki o danej nazwie w folderze strony i nad nim (dla _layout.tsx i _state.ts)
             layouts.ts         szuka ram _layout.tsx strony
             state-scope.ts     _state.ts obejmujące stronę; pilnuje, by strona używała tylko stanu ze swojej gałęzi
  page/      shell.tsx          szkielet strony HTML
             styles.ts          zbiera CSS strony
             sticky-bars.ts     mierzy przyklejone paski
             class-names.ts     łączy klasy CSS (dawniej cx.ts)
             hydration.ts       hydrate: komponent, który ma ożyć w przeglądarce
             partial-hydration-runtime.ts   ożywia te komponenty w przeglądarce
             state.ts           sessionState: sygnał zapisany w sessionStorage
             error-boundary.ts  hydrationBoundary wokół każdego ożywianego komponentu; ErrorBoundary dla stron (@cis/tsx-web/page/error-boundary)
             dev-notices.ts     tryb dev na stronie: żółty pasek [dev] warn-only, czerwony panel błędów ożywiania
             error-page.ts      strona błędu trybu dev (start, rysowanie); zwykły napis + CSS powłoki
             code-text.ts       tekst modułu bez komentarzy i szablonów `…` — do szukania importów
             parts.ts           części paczki i ich style; elementy zgłasza mod.ts
  pipes/     Tec.pipe, Tex.pipe nie są opcjonalne, są zawsze
             libraries.ts       highlight.js i KaTeX podane przez projekt
  config/    project.ts         czyta ConfigTSXWEB.toml; WARN_ONLY dla sekcji [dev]
             importmap.ts       adresy bibliotek dla przeglądarki
  paths/     project.ts         gdzie leży projekt
             import-file.ts     importFile: moduły projektu przez `import( url.href )`, bez szablonu `file://${…}` (błąd 0.1.0 z JSR na Windows)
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
  libs.ts                       libs: spis bibliotek z mapping/ z opisami i liniami importu
  new/       new.ts             new <rodzaj> <ścieżka> [--no-css]: nowy plik z szablonu templates/new/; pusty .css domyślnie
  routes.ts                     routes: odpala `deno run -A start.ts routes`; mod.ts wtedy woła loadPages i printRoutes zamiast serwera
  doctor/    doctor.ts          doctor: kroki 1–2 (pliki, biblioteki), potem odpala `deno run -A start.ts doctor <błędy> <uwagi>`
             site-checks.ts     kroki 3–6 w procesie projektu: strony, komponenty ożywiane, osierocone .css, typy
             report.ts          wiersze ok/uwaga/błąd, liczniki, podsumowanie i kod wyjścia
  types/     type-files.ts      TYPE_FILES, readTypeFile, compareTypes (init, fix-types, doctor krok 6)
             fix.ts             fix-types: + brak, ~ inny (stary do __to_delete/types/), = taki sam
  remap/     check.ts, fix.ts   check-remap i fix-remap: deno.jsonc projektu a spis w mapping/
  export.ts                     zapis strony do dist/ (ghpages)
  bilingual.ts                  komunikaty EN i PL (dawniej core/common/messages.ts)
```

`core/` nie bierze nic z `cli/` ani z `elements/`. Wszystko łączy `mod.ts`: tu jest `start`. Loader wypisuje swój jeden błąd w obu językach sam.

### `elements/` (dawniej `widget/`)

Leży w folderze głównym. To coś jak `std`, tylko dla tsx-web; elementów będzie więcej.

Elementy rozszerzają HTML: to nowe znaczniki, np. `<Table>`. **Opcjonalne**, bez przymusu. Należą tu także `TitleSection` i `TitleArticle`, które używają `bindtitle`.

Nowy element trzeba dopisać w `elements/parts.ts` (stała `ELEMENTS`) i w `exports` w `deno.jsonc`.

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
- `**/*.pipe.{css|tsx}`, `**/*.pipes.{css|tsx}` — rury (dawniej `site/screen/**/*.render(s)`); warstwa `element`
- `**/*.fragment.{css|tsx}`, `**/*.fragments.{css|tsx}` — zastępują dawne `site/layout/**/*.section(s)`; warstwa `fragment`

Rura (pipe) to rodzaj makra: pozwala uzyskać coś, pisząc coś innego, albo opisując to w jakimś języku (np. wzór w LaTeX, który rysuje KaTeX). Zapisuje się ją wyłącznie jako szablon
z tagiem (tagged template, ECMAScript), a nie jako dowolny komponent. Ma jedną z dwóch postaci:

- `` tag`treść` `` — bez parametrów, np. `` tec`const x = 1;` ``, `` tex`a^2 + b^2` ``
- `` tag( parametry… )`treść` `` — z parametrami, np. `` tec( "ts" )`const x = 1;` ``, `` tecs( { lang: "ts" } )`…` ``
- w obu postaciach treść może mieć wstawki `${…}`: zwykły JavaScript, liczony przed rurą, a wynik wchodzi do treści jako tekst, np. `` tec( "ts" )`const x = ${2 + 3};` `` →
  `const x = 5;`

Treść między odwrotnymi apostrofami jest w dowolnym wybranym języku (TypeScript, LaTeX…), a rura zamienia ją na węzeł JSX. Plik `.pipe.tsx` może obok rury eksportować komponent,
który ją rysuje (`Tec`, `Tex`), ale wejściem rury jest zawsze szablon z tagiem. Komponent, który przyjmuje tylko właściwości i dzieci, to element (`.element.tsx`), a nie rura.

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
- `deno.jsonc` projektu dostaje styl `fmt` paczki, bo w nim są napisane pliki z `init`

### Biblioteki dla `Tec` i `Tex`

highlight.js i KaTeX na razie podaje projekt: `init` wpisuje je do każdego nowego projektu i już o nie nie pyta.

### `ConfigTSXWEB.toml`

Klucze są po angielsku, komentarze po polsku: `lang` (dawniej `jezyk`), `title` (`tytul`), `browser-imports` (`przegladarka`), `loader`.

## Publikacja i zgodność (od 0.1.1)

- **Publikacja:** `.github/workflows/publish.yml` publikuje w JSR po wypchnięciu tagu wersji (np. `0.1.1`, `0.2.0-rc.1`). Tag musi leżeć na `main` i równać się `version` z
  `deno.jsonc`. Publikuje `deno publish` (bez Node i npm); z GitHub Actions JSR dostaje provenance. Lokalnie już nie publikujemy.
- **Środowiska w JSR:** Deno i przeglądarki. Punkty wejścia dla stron i komponentów ożywianych (`page/*`, `pipes/tec`, `routes/bindtitle`, `elements/*`) nie mają w grafie importów
  API Deno ani `node:` i silnik wysyła je do przeglądarki. Tylko Deno: `mod.ts` (serwer i polecenia); tylko serwer: `pipes/tex`, `routes/guidebar`. Node.js, Bun i Cloudflare
  Workers: nie, bo serwer używa API Deno. Nowy kod w tych punktach wejścia nie może sięgać do `Deno.*`.
- **Wersje próbne:** `-beta.N` — kod i testy między wydaniami; `-rc.N` — kandydat do wydania. Nad dokumentacją (README, wiki, opisy `@module`, `types/*.d.ts.txt`) Claude pracuje
  dopiero w wersji `-rc`, chyba że autor wyraźnie poprosi wcześniej.
- **Ściąga: wydanie z tagiem** (PowerShell, w katalogu `tsxr`; numer wersji taki jak `version` w `deno.jsonc`):

  ```powershell
  deno fmt --check; deno lint                       # to samo sprawdza publish.yml
  git add -A
  git commit -m "0.1.3-beta.1"
  git push origin main                              # najpierw commit: tag musi leżeć na main
  git tag -a 0.1.3-beta.1 -m "0.1.3-beta.1"         # tag z opisem: autor, data, wiadomość
  git push origin 0.1.3-beta.1                      # to uruchamia publikację w JSR
  ```

  Wynik: zakładka Actions w GitHubie. Gdy publikacja się nie uda, tag można usunąć (`git tag -d 0.1.3-beta.1; git push origin :refs/tags/0.1.3-beta.1`), poprawić i wypchnąć
  ponownie. Wersji, która już weszła do JSR, nie da się opublikować drugi raz: wtedy kolejny numer (`-beta.2`).

- **Gałąź `dist` (zbudowany tsx-web dla esm.sh):** gałąź osierocona, jak `gh-pages`: bez wspólnej historii z `main`, więc GitHub nie proponuje scalania. Założenie, raz (PowerShell,
  w katalogu `tsxr`; wymaga git ≥ 2.42; folder roboczy `..\tsxr-dist` obok repo, `main` zostaje nietknięty):

  ```powershell
  git worktree add --orphan -b dist ..\tsxr-dist   # nowa pusta gałąź w osobnym folderze
  cd ..\tsxr-dist
  git commit --allow-empty -m "dist: start"
  git push -u origin dist
  cd ..\tsxr
  ```

  Starszy git (sprawdź: `git --version`): zamiast pierwszego wiersza `git worktree add --detach ..\tsxr-dist`, potem w `..\tsxr-dist`: `git switch --orphan dist`.

  Adres w esm.sh: `https://esm.sh/gh/mod-by-cis/tsx-web@dist`.

## Plany (ustalone przez autora, 18–19 grudnia 2026)

Szczegóły i otwarte pytania: `roadmap.md`.

- **🟦 Plan pierwszy, serce (zostaje):** Deno + VS Code z `tsgo`, projekt w TypeScript 7.1 z Preact 11.3, biblioteki z JSR, esm.sh albo lokalne; `@cis/tsx-web` uruchamia stronę,
  eksport na GitHub Pages. Później: Ende zamiast Deno, inne miejsca publikacji, praca tylko lokalnie.
- **🟩 Plan drugi, tsx-web jako PWA:** strona na GitHub Pages (`https://mod-by-cis.github.io/tsx-web`), instalowana jako PWA, działa bez Deno i bez internetu. Edytor, „START” bez
  budowania i bez serwera, eksport i import projektu, wspólny Vendor bibliotek dla wszystkich projektów. Rdzeń w Rust → WASM; JS stron wykonuje przeglądarka.
- **Edytor PWA:** egui + Rust → WASM. Wynik po „START” otwiera się w osobnej karcie.
- **Zasada wyboru dróg:** najpierw cel (brak długu technologicznego, niezależność), potem szybkość. Własny wbudowany silnik JS (np. V8 przez `deno_core`) jest sprzeczny z celem.

## W puli dyskusji

Niezatwierdzone. Nie traktuj tego jak ustaleń.

- klucz w `ConfigTSXWEB.toml`: `browser-imports` czy `client-imports`
- zmienne w adresie, np. folder `web/routes/koty/[imie]/`; autor wróci do tego tematu
- plik generowany przez silnik (np. `tsx-web.gen.ts`) z listą tras i części; dopiero dla środowiska WASM, jeśli okaże się potrzebny
- nazwy klas CSS i atrybutów `data-…` są jeszcze po polsku (np. `guidebar-belka`, `data-listwa="gora"`, `tec-blok`)
- punkt wejścia `/web` do używania tsx-web bez Deno, np. w samej przeglądarce przez `https://esm.sh/jsr/@cis/tsx-web@…/web`; plan na przyszłość, po celu 1 (własny loader w WASM).
  Wymaga: plików projektu przez `fetch` zamiast `Deno.readDir`/`readTextFile`, zamiany TSX na JS w WASM zamiast `tsgo`, adresów stron po stronie przeglądarki (np. Service Worker)
  zamiast `Deno.serve`. Nazwa `/web` nie zderza się z folderem `web/`: to adres w paczce, a `web/` to folder w projekcie użytkownika. Wtedy całą paczkę można zaznaczyć w JSR jako
  zgodną z przeglądarkami
