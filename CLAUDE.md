<!--
  @project-metadata
  @path ./CLAUDE.md
  @author Jan Roman Cisowski
  @see https://orcid.org/0009-0009-2907-3792
  @see https://github.com/mod-by-cis/tsx-web
  @description Instrukcje, zasady i aktualna struktura repozytorium tsx-web.
-->

# Meta Framework TSX-WEB

Plik dla Claude. ⚠️ Przeczytaj go przed każdą pracą w tym repozytorium.

Opisuje aktualną strukturę i zasady ustalone przez autora.

## Stan

Opisuje bieżący stan repozytorium. Numeru wersji ani commitu tu nie wpisujemy: wersja paczki jest tylko w polu `version` w `deno.jsonc`. Każdą następną zmianę układu najpierw ustal
z autorem i zapisz tutaj, dopiero potem zmieniaj kod.

## Zasady

> Każdy plik powinien mieć zakomentowaną metryczkę z krótkim opisem, np.:
>
> ```ts
> /**
>  * @project-metadata
>  * @path ./infra/deno/jobs/fix-types/type-files.ts
>  * @module infra/deno/jobs/fix-types/type-files
>  * @author Jan Roman Cisowski
>  * @see https://orcid.org/0009-0009-2907-3792
>  * @see https://github.com/mod-by-cis/tsx-web
>  * @description ...
>  */
> ```

- Nazwy plików i zmiennych są po angielsku.
- Wszystkie komentarze są po polsku.
- Jeśli użytkownik czegoś nie importuje, nazwa opisowa nie jest zła, nawet długa: `partial-hydration-runtime.ts`.
- Identyfikatory w kodzie (zmienne, stałe, funkcje, klasy, typy, przestrzenie nazw) są po angielsku, także te, które wpisuje użytkownik: `title` (dawniej `tytul`), `repeat`
  (`powtorz`), `texBlock` (`texBlok`), `<Tec block>` (`blok`).
- Zadania projektu: `deno task start` (dawniej `czytaj`), `deno task dev` (`czytaj-pisz`), `deno task ghpages`, `deno task x` (CLI tsx-web, np. `deno task x doctor`; z `links` —
  wersja z dysku). Zmienne środowiska: `RELOAD` (dawniej `PRZELADUJ`), `BASE` (`BAZA`).
- Wersja paczki: pole `version` w `deno.jsonc` (jedyne miejsce, gdzie się ją wpisuje). `CLAUDE.md`, `roadmap.md`, `todo.md`, `next.txt`, `elements/TODO.md` i `.vscode/` nie
  trafiają do JSR (`publish.exclude` w `deno.jsonc`); są tylko w Git.
- Biblioteki z esm.sh ustala tsx-web: karty w `mapping/` (źródło: pole `exports` z package.json każdej paczki). `init` wpisuje z nich `imports` i `browser-imports`; każdy wiersz ma
  bliźniaka z przedrostkiem `@cis/tsx-web/remap/`. Paczka nie może eksportować niczego pod `./remap/`. Przy starcie `core/config/library-versions.ts` porównuje `deno.jsonc`
  projektu z kartami: inny adres zatrzymuje start, brak wiersza daje ostrzeżenie.
- Biblioteki z esm.sh mają dopisek `?external=…`, żeby każda (zwłaszcza Preact) była w jednym egzemplarzu.
- Najpierw wyjaśnij, co i dlaczego chcesz zmienić. Dopiero potem zmieniaj.
- Wpisuj tu tylko to, co ustalił autor. Własnych pomysłów nie dopisuj.
- Możesz zgłaszać pomysły optymalizujące, zwłaszcza unowocześniające korzystające z ekskluzywnych wyrafinowanych trików, ale dopiero dyskusja z autorem, i wyrażna jego zgoda,
  spowoduje dopisanie takiego pomysłu do tego pliku,a dopiero po dopisaniu, i ponownym omówieniu wdrożenia będzie cień możliwości takiego pomysłu zrealizowania ale dopiero po
  zgodzie autora.
- Gdy nie wiadomo, gdzie coś ma leżeć, zapytaj. Nie zgaduj.
- `templates/types/**` musi zawsze podążać za wprowadzanymi zmianami i w miarę na bieżąco być aktualizowany, także po zmianach autora, których tam nie uzupełnił.
- Dwa foldery typów, poprawność musi być zachowana w obu:
  - `templates/types/**` — trafia do projektów jako ich `types/**` (`init`, `fix-types`);
  - `types/**` — dla samego tsx-web, żeby edytor (VS Code) poprawnie sprawdzał kod paczki.
- Paczka powstaje dla własnych projektów autora. To, że coś jest już gdzieś wdrożone inaczej (np. eksport, komponent, użycie w `demos/*`), nie jest argumentem przeciw pomysłowi.
  Nie nazywaj tego „zmianą łamiącą” i nie hamuj nią dyskusji. Wystarczy podać, co trzeba potem poprawić.
- Na razie proponuj tylko to, co zadziała po eksporcie na GitHub Pages: bez serwera (np. bez `_middleware`, tras zwracających JSON, stanu na serwerze).
- Arkusze CSS występujące w parze z TSX, mają nasłuchiwać zmiennych CSS (`var(--…)`) z `core/page/theme.css`, przeznaczonych do nadpisywania w `:root`.
- Nie wpisuj w arkusze CSS na sztywno wartości, które odpowiadają tokenom motywu (kolory, tła powierzchni, akcenty, zaokrąglenia, czasy przejść itp.) — używaj zmiennych z motywu,
  np. `--theme-fg-muted`, `--theme-surface`, `--theme-accent`, `--theme-accent-soft`, `--radius-sm`, `--transition-fast`.
- Każdy z pośród plików CSS występujących w parach z plikami TSX, wyłącznie odczytuje zmienne; nie definiuj w nim własnych bloków `:root` ani lokalnych zamienników palety.
- Jeśli potrzebnej zmiennej jeszcze nie ma, zdefiniuj nową w `core/page/theme.css` (tak aby można ją było nadpisywać w `:root`), zamiast wpisywać surową wartość w pliku elementu.
- Nazwy zmiennych i klas CSS powinny być po angielsku, a komentarze do nich po polsku.
- Zmienne definiowane w `core/page/theme.css` powinny być idiomatyczne i samodokumentujące się (opisowe), aby osoba bez znajomości dokładnej naszego kodu wiedziała na co ma wpływ
  ta zmiana.
- Nazewnictwo klas CSS buduj według schematu kebab-case: `el-<element>-<role>[-<detail>]`, gdzie `element` to nazwa naszego elementu np `Section`.
- Komentarze w arkuszach CSS pisz **po polsku**.

## Struktura

### Foldery główne

| Folder                      | Na co                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `../branch_main/.githooks/` | skrypty, które Git uruchamia sam; `pre-commit` sprawdza format i błędy przed commitem                                                       |
| `../branch_main/.github/`   | workflow GitHub Actions (`workflows/publish.yml`, `workflows/dist.yml`); wykluczone z JSR                                                   |
| `../branch_main/.vscode/`   | ustawienia edytora (`settings.json`)                                                                                                        |
| `../branch_main/core/`      | silnik niezależny od `Deno.*`; podzielony według odpowiedzialności: `server/`, `routes/`, `page/`, `pipes/`, `config/`, `paths/`, `preact/` |
| `../branch_main/elements/`  | elementarne rozszerzenia HTML w dwóch grupach: `universal/` i `hydration/`; rejestrowane przez `elements/parts.ts`                          |
| `../branch_main/controls/`  | kontrole widoku 2D (`d2/`) i 3D (`d3/`): same `.ts`, handlery pod suwaki i blokady, bez wyglądu; skrót `@c/`                                |
| `../branch_main/demos/`     | przykładowe projekty jako submoduły Git (lista w `.gitmodules`); wykluczone z JSR                                                           |
| `../branch_main/examples/`  | folder na przykłady; wykluczony z JSR                                                                                                       |
| `../branch_main/infra/`     | adaptery środowisk uruchomieniowych: `deno/` (aktywny), `ende/` (pusty `.gitkeep`), `rust/` (pusty `.gitkeep`)                              |
| `../branch_main/mapping/`   | spis bibliotek z esm.sh (karty: wersja, wiersze `imports`, punkty wejścia, kto używa) — dane, nie importy                                   |
| `../branch_main/scripts/`   | skrypty robocze i wydaniowe (`bump-pub.sh`, `bump-pub.ps1` i inne); wykluczone z JSR                                                        |
| `../branch_main/templates/` | szablony kopiowane przez `init` i `new`; kod jako `.txt` (JSR przerabia publikowane `.ts`/`.tsx`); `templates/types/` trafia do JSR         |
| `../branch_main/tests/`     | folder na testy; wykluczony z JSR                                                                                                           |
| `../branch_main/trash/`     | odłożone pliki; ignorowane przez Git, `deno fmt`/`deno lint` i wykluczone w `deno.jsonc`                                                    |
| `../branch_main/types/`     | lokalna kopia `.d.ts` dla VS Code w tym repozytorium; wykluczona w `deno.jsonc`                                                             |
| `../branch_wiki/`           | dokumentacja w formie GitHub Wiki; osobne repozytorium Git                                                                                  |
| `../branch_dist/`           | (github tree, gałąź dist) tu trafiają rezultaty/ bundle z niektórych skryptów aby nie zaśmiecać głównej gałęzi                              |

Pliki główne: `mod.ts` (łączy `core/`, `infra/deno/`, `elements/` i `controls/`, eksportuje `start` i uruchamia `runCli()`), `deno.jsonc`, `deno.lock`, `CLAUDE.md`, `LICENSE`,
`README.md`, `roadmap.md`, `.gitattributes`, `.gitignore`, `.gitmodules`.

Submoduł `demos/starter/`: repozytorium https://github.com/mod-by-cis/tsx-web-demo-starter (gałąź `main`), przykładowy projekt dawniej leżący w `TRY/demo_02`. Jego `deno.jsonc` ma
`"links": ["../.."]`, czyli używa paczki z `branch_main`. Zmiana w starterze to dwa commity: najpierw commit i `git push` w `demos/starter/`, potem w `branch_main`
`git add demos/starter` i commit (zapisuje wskaźnik na commit startera). Klonowanie razem z przykładem: `git clone --recurse-submodules`.

### `core/`

```
core/
  server/    mode.ts              tryb dev (setDevMode z mod.ts, z RELOAD); start, ghpages, routes, doctor zawsze ściśle
             start.tsx            loadPages wczytuje strony, ramy i nawigację (checkVersions=false dla doctor); createEngine na tym buduje serwer
             assets.ts            podaje obrazy, czcionki, style
  routes/    anchors.ts           Kotwice nagłówków: Anchors, slug, uniqueId, textOf
             branch-files.ts      pliki o danej nazwie w folderze strony i nad nim (dla _layout.tsx i _state.ts); branchFiles (szuka plików w górę do web/routes/)
             clusters.ts          pliki _cluster.ts w web/routes/ (nazwy grup nawigacji bez stron); CLUSTER_FILE, findClusters
             guidebar.{css,tsx}   Dyspozytor: RoutesGuide, buildSiteGuide, GuidebarShell
             layouts.ts           szuka ram _layout.tsx strony LAYOUT_FILE (_layout.tsx), findLayouts
             not-found.tsx        Error404PageNotFound (strona 404 z mapą stron)
             parts-overview.tsx   strona /__parts (tylko dev): części z grafów stron i podgląd z eksportu `preview`;, PARTS_PATH (/__parts), collectParts, PartsOverview (tylko dev)
             state-scope.ts       _state.ts obejmujące stronę; pilnuje, by strona używała tylko stanu ze swojej gałęzi; STATE_FILE (_state.ts), findStates, checkStateScope
  page/      class-names.ts       cx(...) łączy klasy CSS 
             code-text.ts         tekst modułu bez komentarzy i szablonów `…` — do szukania importów
             dev-notices.ts       tryb dev na stronie: żółty pasek [dev] warn-only, czerwony panel błędów ożywiania
             error-boundary.ts    hydrationBoundary wokół każdego ożywianego komponentu; ErrorBoundary dla stron (@cis/tsx-web/page/error-boundary)
             error-page.ts        strona błędu trybu dev (start, rysowanie); zwykły napis + CSS powłoki
             hydration.ts         hydrate: komponent, który ma ożyć w przeglądarce
             partial-hydration-runtime.ts   ożywia te komponenty w przeglądarce
             parts.ts             rejestr części paczki (page/*, pipes/*) i ich CSS; elementy zgłasza mod.ts
             shell.tsx            szkielet strony HTML
             state.ts             sessionState: sygnał zapisany w sessionStorage
             sticky-bars.ts       mierzy  przyklejone paski, [data-sticky-bar="top"|"bottom"] → --sticky-bar-top, --sticky-bar-bottom
             styles.ts            zbiera CSS strony: usedModules, pageStyles, shellCss, orphanCss, HYDRATION_FILE, ASSETS, BARREL (_ANY.ts)
             normalize.css        warstwa reset: ujednolicenie różnic między przeglądarkami; wyłącza CssDisabledNormalize = true
             reset.css            warstwa reset: pełne zerowanie stylów przeglądarki (po normalize.css); wyłącza CssDisabledHardReset = true
             theme.css            domyślne zmienne motywu w :root (kolory, typografia, układ, kod); dołączany przez styles.ts do warstwy shell; nadpisywalne w projekcie
                                  kolory jako light-dark(jasny, ciemny); [data-theme="light"|"dark"] na <html> wybiera motyw, bez niego — jak system
             theme-mode.ts        skrypt w <head>: motyw z localStorage i klik w [data-theme-toggle] (przełącznik w nawigacji)
             sticky-headings.ts   skrypt (gdy StickyHeadings): odstęp od góry przyklejonych nagłówków [data-sticky-heading] → --section-sticky-offset
  pipes/     libraries.ts         ProvidedHljs, ProvidedKatex, provide*/provided*
             Tec.pipe.{css,tsx}   rura tec/tecs i komponent Tec (highlight.js; serwer i przeglądarka)
             Tex.pipe.{css,tsx}   rura tex/texBlock i komponent Tex (KaTeX; tylko serwer)
  config/    importmap.ts         czyta konfigurację projektu (deno.json / deno.jsonc; ma też istniejący wpis ende.json) i buduje importmap oraz URL CSS KaTeX
             library-versions.ts  porównuje imports projektu z kartami w mapping/
             project.ts           czyta ConfigTSXWEB.toml; WARN_ONLY = [ "guide", "state-scope", "libraries" ] dla [dev]
             config-schema.ts     JSON Schema ConfigTSXWEB.toml dla edytora (podpowiedzi, opisy, sprawdzanie), z DEFAULT_CONFIG, WARN_ONLY, LOADER_NAMES
  paths/     fs.ts                obsługa plików na dysku: HostFs, DirEntry, provideFs, hostFs
             import-file.ts       moduły projektu importowane przez: importFile: import( file.href ) (obejście problemu z file://${…} na Windows z JSR)
             package.ts           gdzie leży paczka: PACKAGE_ROOT, PACKAGE_PATH (/@tsx-web/), BROWSER_START, fileFromPath, browserPath, isLocal
             project.ts           gdzie leży projekt: setProject, projectRoot, inProject
  preact/    bridge.ts            Preact podany przez projekt: ProvidedPreact, providePreact, preact, h, Fragment, lazyContext
             types.ts             Typy Preacta 11.3
```

Foldery dzielimy według tego, **czym się coś zajmuje**, a nie na klienta i serwer. Dlatego kod z przeglądarki nie ma osobnego folderu.

Słowa `island` nie używamy; mówimy o ożywianiu (hydration).

Dwa modele JSX (decyzja autora): pliki `.tsx` paczki mają pragmy `@jsxRuntime classic` i `@jsx h` z `h` z `core/preact/bridge.ts`, a projekt użytkownika używa `react-jsx` z
`jsxImportSource: "preact"`. Zostają oba: `react-jsx` w paczce dopisałby import `preact/jsx-runtime`, czyli adres Preacta w paczce i ryzyko drugiej kopii Preacta.

Istniejące importy zwrotne z `core/` do `infra/deno/syntax/` (do odwrócenia dopiero przy wdrażaniu kolejnego środowiska):

- `core/config/project.ts` → `../../infra/deno/syntax/select.ts`
- `core/server/start.tsx` → `../../infra/deno/syntax/partial-hydration-modules.ts`

### `infra/`

```text
infra/
  deno/
    fs.ts                         denoFs (implementacja HostFs)
    runtime.ts                    PACKAGE_ROOT, ServerAddress, reeksporty dla mod.ts, runCli() (CLI i TUI)
    mock/deno.ts                  deklaracja typów Deno używanych przez cmd-tui.ts
    core/      cmd-dialog.ts      DialogRegistry
               cmd-prepare.ts     PreparedCommand, prepareCommand
               cmd-reg.ts         CommandRegistry, parser metadanych i generator poradników
               cmd-tui.ts         CommandTui (raw mode, menu, przepływy)
    config/    config-msg.ts      Lang (en/pl), dialogs, ALT_SCREEN, ECHO_CHOICES
               config-reg.ts      rejestracja Cmd, podkomend i flag
               config-run.ts      commandHandlers
               config-tui.ts      registry_tui
    jobs/      bilingual.ts       BilingualMessage, formatBilingual
               shared.ts          pickedFlags, stringOption, cliArgs, printDryRun
               export.ts          exportPages (dist/, BASE)
               routes.ts          ROUTES_ARG, printRoutes
               routes/run.ts      runRoutesJob
               dev/port.ts        pickFreePort (ma istniejące sprawdzenie "Ende" in globalThis)
               dev/reload.ts      RELOAD, RELOAD_STREAM_PATH (/__reload), reloadStream, RELOAD_SCRIPT
               doctor/report.ts   DOCTOR_ARG, FOUND_ERRORS, liczniki i wypisywanie kroków
               doctor/run.ts      runDoctorJob (kroki 1–2, potem start.ts doctor)
               doctor/site-checks.ts  runSiteChecks (kroki 3–6)
               fix-types/type-files.ts  TYPE_FILES, readTypeFile (fetch z templates/types/), compareTypes (ma istniejące sprawdzenie "Ende" in globalThis)
               fix-types/run.ts   runFixTypesJob (stare wersje do trash/types/)
               init/run.ts        runInitJob, projectDenoJson, localPackage, denoJson
               libs/run.ts        runLibsJob
               new/run.ts         runNewJob (page, hydration, element, fragment, layout, state; --no-css)
               outdated/run.ts    runOutdatedJob
               remap/check.ts     runCheckRemapJob
               remap/fix.ts       runFixRemapJob (punktowe patchowanie JSONC z obsługą BOM)
               servers/register.ts  registerServer, runningServers
               servers/sign-in.ts   onOpen
               servers/list.ts      runListServersJob (lokalnie wskazuje ${localPath}/mod.ts)
               servers/stop.ts      runStopServersJob (all | <port-number>)
    syntax/    select.ts          "@deno/loader with node:fs" vs "loader without node"
               partial-hydration-modules.ts  przygotowuje ich kod dla przeglądarki; prepareBrowserModules, BROWSER_START
               typescript.ts      szuka natywnego TypeScriptu >= 7.1.0 (TSGO, katalog ts7, rozszerzenie VS Code TypeScriptTeam.native-preview, tsc/tsgo w PATH)
               with-node.ts       @deno/loader@^0.5.0 + @std/encoding@^1.0.10/base64 (moduły node:* wbudowane w Deno)
               without-node.ts    natywny tsc/tsgo jako osobny proces, bez modułów node:*
  ende/.gitkeep
  rust/.gitkeep
```

Polecenia CLI (`deno run -A mod.ts [komenda] [opcje]`, flagi globalne: `--ui`, `--dry-run`, `-h`/`--help`, `--lang <en|pl>`): `init`, `outdated` (alias `old`), `libs`, `new`,
`routes`, `doctor`, `fix-types`, `check-remap`, `fix-remap`, `list`, `stop`.

`core/` nie bierze nic z `infr/deno/runtime` ani z `elements/`. Wszystko łączy `mod.ts`: tu jest `start`. Loader wypisuje swój jeden błąd w obu językach sam.

### stare CLI (jest w trash) `cli/`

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
             fix.ts             fix-types: + brak, ~ inny (stary do trash/types/), = taki sam
  remap/     check.ts, fix.ts   check-remap i fix-remap: deno.jsonc projektu a spis w mapping/
  export.ts                     zapis strony do dist/ (ghpages)
  bilingual.ts                  komunikaty EN i PL (dawniej core/common/messages.ts)
```

### `elements/`

Elementarne rozszerzenia HTML w dwóch grupach (nazwy mają po 9 liter):

- `elements/universal/` — działają wszędzie: na serwerze i w ożywianym komponencie (`*.hydration.tsx`). Skrót w importach: `@u/<nazwa>`.
- `elements/hydration/` — działają tylko w ożywianym komponencie (na serwerze rysują pusty kontener). Skrót w importach: `@h/<nazwa>`.

Skróty to wpisy przedrostków w `imports` projektu, które dopisuje `init`: `"@u/": "jsr:/@cis/tsx-web@^…/elements/universal/"`, `"@h/": "…/elements/hydration/"` i
`"@p/": "…/pipes/"` (rury: `@p/tec`, `@p/tex`), a także `"@c/": "…/controls/"` (kontrole widoku, patrz `controls/`). Adres `jsr:/` z ukośnikiem, inaczej Deno nie złoży przedrostka
z resztą adresu. Lista skrótów: `PART_ALIASES` w `core/page/parts.ts` (drugie pole to początek adresu w `exports`, nie folder). Każda część jest zarejestrowana pod oboma adresami
(funkcja `aliased()`), żeby silnik znalazł jej CSS i plik dla przeglądarki niezależnie od tego, który adres napisał użytkownik. Kod silnika sprawdza użycie części przez
`usesPart()`, nie przez porównanie napisów.

Kształt liter skrótów: zajęte `@u`, `@h`, `@p`, `@c` — litery o podobnym kształcie, łatwe do zapamiętania. Przyszłe skróty bierzemy tylko z liter o tym samym kształcie: wolne `@q`,
`@o`, `@d`, `@b`, `@n`, `@g`, ewentualnie `@s`. Innych liter na skróty nie używamy.

`elements/universal/`:

- `Table.element.{css,tsx}` (`Table`, `Box`, `Row`, `Col`, `repeat`)
- `Section.elements.{css,tsx}` (`Section`, optional `children`)
- `Section.children-preset.elements.css` — predefiniowany styl natywnych tagów w treści i stopce `Section`
- `Paragraph.elements.{css,tsx}` (`P`)
- `HrefList.elements.{css,tsx}` (`HrefList`)
- `Cockpit.elements.{css,tsx}` (`Cockpit`)
- `Button.elements.{css,tsx}` (`Button`)
- `Label.elements.{css,tsx}` (`Label`)
- `Input.elements.{css,tsx}` (`Input`)
- `Checkbox.elements.{css,tsx}` (`Checkbox`)
- `Slider.elements.{css,tsx}` (`Slider`; ma w środku `Input`, więc w `elements/parts.ts` niesie też jego CSS)
- `Stick.elements.{css,tsx}` (`Stick`): wygląd kółka ruchu dla `Stick2D`; bez własnego stanu: położenie gałki podaje `thumb`, wychylenie zgłasza `onTilt( dx, dy, zasięg )`
- `Knob.elements.{css,tsx}` (`Knob`): wygląd pokrętła dla `Knob2D`; bez własnego stanu: obrót podaje `angle`, ruch zgłaszają `onGrab`, `onTurn`, `onRelease`

`elements/hydration/`:

- `Canvas3D.elements.{css,tsx}` (`Canvas3D`): płótno WebGL dla sceny three. Paczka nie importuje three: projekt podaje swój moduł (`three={THREE}`) i funkcję `create`, która zwraca
  widok (`render`, `resize`, `dispose`).
- `Canvas2D.elements.{css,tsx}` (`Canvas2D`): płótno 2D; `create( ctx, canvas )` zwraca widok (`render`, `resize`, `dispose`); przed każdą klatką element czyści płótno i ustawia
  przekształcenie, więc `render` rysuje w pikselach CSS.
- `Svg2D.elements.{css,tsx}` (`Svg2D`): SVG na całą powierzchnię rodzica; `children` w `<g transform="matrix(…)">` z `view.transform( szerokość, wysokość )`, rysowane od nowa po
  `view.listen`; `overlay` w pikselach ekranu; `attach( svg )` podłącza np. `Pointer2D`. Typ widoku jest strukturalny (wystarczy `View2D`), więc `elements/` nie importuje z
  `controls/`.

Nowy element trzeba dopisać w `elements/parts.ts` (stała `ELEMENTS`, funkcja `aliased()` daje oba adresy), w `exports` w `deno.jsonc` i w `templates/types/tsx-web.d.ts.txt` (moduł
pełny i moduł skrótu `@u/…` albo `@h/…`).

### `controls/`

Kontrole widoku, niezależne od tego, co widok pokazuje; ważne jest tylko, czy widok jest 2D, czy 3D. Same pliki `.ts` (bez `.tsx`): handlery do podpięcia pod suwaki, przyciski,
kółka i blokady, bez suwaków z wyglądem. Skrót w importach: `@c/<ścieżka>`, np. `@c/d2/view`.

- `pointer-off.ts` (`PointerOff`): blokady `offMov` (przesuwanie i zoom) i `offRot` (obrót). Blokada wyłącza tylko reakcję na mysz i dotyk; suwaki działają dalej.
- `listeners.ts`: słuchacze zmian (wewnętrzne, bez wpisu w `exports`).
- `parts.ts` (`CONTROLS`): rejestr kontroli jako części bez CSS; zgłasza go `mod.ts` (`registerParts`). Bez rejestru ożywiany komponent nie dostałby ich plików w przeglądarce. Nową
  kontrolę trzeba dopisać w `controls/parts.ts`, w `exports` w `deno.jsonc` i w `templates/types/tsx-web.d.ts.txt` (moduł pełny i moduł skrótu `@c/…`).

`controls/d3/` — kamera krąży wokół środka sceny. Liczenie na three: projekt podaje swój moduł (`View3D( THREE, camera, start )`).

- osie ekranu: `axver` (axis vertical), `axhor` (axis horizontal), `axper` (axis perspective);
- nastawy: `rot_axver`, `rot_axhor`, `rot_axper` (rotation, w stopniach), `mov_axver`, `mov_axhor`, `mov_axper` (movement; `mov_axper` to zbliżanie się i oddalanie, nie osobny
  zoom), `pov_axper` (point of view: siła perspektywy, kąt widzenia);
- pliki: `names.ts`, `three-like.ts` (typy tego, czego potrzeba z three), `view.ts` (`View3D`), `pointer.ts` (`Pointer3D`).

`controls/d2/` — układ prawoskrętny: x w prawo, y w górę, kąty rosną przeciwnie do wskazówek zegara. Odwrócenie osi y z SVG i canvas zostaje w środku kodu (`View2D.transform`).

- 12 osi ruchu co π/12, każda z dwoma kierunkami: dodatni to kąt w [0, π), ujemny — w [π, 2π): `mov_xx` (0, π), `mov_xw` (π/12, 13π/12), `mov_wx` (π/6, 7π/6), `mov_ww` (π/4, 5π/4),
  `mov_wy` (π/3, 4π/3), `mov_yw` (5π/12, 17π/12), `mov_yy` (π/2, 3π/2), `mov_yv` (7π/12, 19π/12), `mov_vy` (2π/3, 5π/3), `mov_vv` (3π/4, 7π/4), `mov_vx` (5π/6, 11π/6), `mov_xv`
  (11π/12, 23π/12);
- ruch to krok kamery od miejsca, w którym stoi teraz, w kierunku liczonym od środka kamery względem ekranu; układ x/y rysunku i wcześniejsze kroki nie mają znaczenia;
- `rot_cp` (center point): obrót wokół środka kamery jako ułamek przy π `[licznik, mianownik]`, zatrzask co π/12;
- `mov_cp`: zoom wokół środka kamery, skala logarytmiczna (powiększenie = 2^k): przyciski „+” i „−”, uszczypnięcie, rolka myszy;
- kółko ruchu (`stick.ts`, `Stick2D`): wychylenie w jednym z 24 kierunków (najbliższy wygrywa, w połowie — losowanie), siła wychylenia to prędkość, po puszczeniu wraca na środek;
- pokrętło obrotu (`knob.ts`, `Knob2D`): widok obraca się o tyle, o ile obrócisz pokrętło, z zatrzaskiem co π/12;
- pliki: `names.ts`, `pi-fraction.ts`, `view.ts` (`View2D`), `stick.ts`, `knob.ts`, `pointer.ts` (`Pointer2D`).

`Pointer2D` i `Pointer3D` przyjmują `HTMLElement` albo `SVGElement` (np. `<svg>` z `Svg2D`).

### `mapping/`

```text
mapping/
  all.ts
  import-lines.ts
  library.ts
  engine-tsx/preact.map-entry-points.ts
  engine-tsx/preact-state.map-entry-points.ts
  ext-3d-graphics/three.map-entry-points.ts
  ext-math-notation/katex.map-entry-points.ts
  ext-syntax-highlighting/highlight.map-entry-points.ts
```

### `templates/`

- Pliki startowe projektu: `gitattributes.txt`, `githooks-no-npm.sh`, `githooks-pre-commit.sh`, `gitignore.txt`, `index.tsx.txt`, `styles.css`, `tsconfig.json`,
  `vscode-extensions.jsonc`, `vscode-settings.jsonc` (`init` zapisuje je jako `.vscode/extensions.json` i `.vscode/settings.json`; flaga `--no-tip-vscode` pomija oba).
- `templates/new/`: `element.tsx.txt`, `fragment.tsx.txt`, `hydration.tsx.txt`, `layout.tsx.txt`, `page.tsx.txt`, `state.ts.txt`.
- `templates/types/`: 6 plików `.d.ts.txt`, `LICENSE-MIT.txt` i `ConfigTSXWEB.schema.json`; wszystkie trafiają do projektu jako `types/**` (`TYPE_FILES`: `deno.d.ts` [albo
  `ende.d.ts` przy `"Ende" in globalThis`], `preact.d.ts`, `preact-signals.d.ts`, `remap.d.ts`, `tsx-web.d.ts`, `LICENSE-MIT.txt`, `ConfigTSXWEB.schema.json`).

## Punkty wejścia (`exports` w `deno.jsonc`)

| Adres importu                                                | Plik                                        | Środowisko                            |
| ------------------------------------------------------------ | ------------------------------------------- | ------------------------------------- |
| `@cis/tsx-web`                                               | `mod.ts`                                    | tylko Deno (serwer i CLI)             |
| `@cis/tsx-web/page/hydration`                                | `core/page/hydration.ts`                    | serwer i przeglądarka                 |
| `@cis/tsx-web/page/state`                                    | `core/page/state.ts`                        | serwer i przeglądarka                 |
| `@cis/tsx-web/page/error-boundary`                           | `core/page/error-boundary.ts`               | serwer i przeglądarka                 |
| `@cis/tsx-web/page/class-names`                              | `core/page/class-names.ts`                  | serwer i przeglądarka                 |
| `@cis/tsx-web/routes/guidebar`                               | `core/routes/guidebar.tsx`                  | tylko serwer                          |
| `@cis/tsx-web/pipes/tec` (`@p/tec`)                          | `core/pipes/Tec.pipe.tsx`                   | serwer i przeglądarka                 |
| `@cis/tsx-web/pipes/tex` (`@p/tex`)                          | `core/pipes/Tex.pipe.tsx`                   | tylko serwer                          |
| `@cis/tsx-web/elements/universal/table` (`@u/table`)         | `elements/universal/Table.element.tsx`      | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/section` (`@u/section`)     | `elements/universal/Section.elements.tsx`   | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/p` (`@u/p`)                 | `elements/universal/Paragraph.elements.tsx` | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/href-list` (`@u/href-list`) | `elements/universal/HrefList.elements.tsx`  | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/cockpit` (`@u/cockpit`)     | `elements/universal/Cockpit.elements.tsx`   | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/button` (`@u/button`)       | `elements/universal/Button.elements.tsx`    | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/label` (`@u/label`)         | `elements/universal/Label.elements.tsx`     | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/input` (`@u/input`)         | `elements/universal/Input.elements.tsx`     | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/checkbox` (`@u/checkbox`)   | `elements/universal/Checkbox.elements.tsx`  | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/slider` (`@u/slider`)       | `elements/universal/Slider.elements.tsx`    | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/stick` (`@u/stick`)         | `elements/universal/Stick.elements.tsx`     | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/universal/knob` (`@u/knob`)           | `elements/universal/Knob.elements.tsx`      | serwer i przeglądarka                 |
| `@cis/tsx-web/elements/hydration/canvas-3d` (`@h/canvas-3d`) | `elements/hydration/Canvas3D.elements.tsx`  | przeglądarka (serwer: pusty kontener) |
| `@cis/tsx-web/elements/hydration/canvas-2d` (`@h/canvas-2d`) | `elements/hydration/Canvas2D.elements.tsx`  | przeglądarka (serwer: pusty kontener) |
| `@cis/tsx-web/elements/hydration/svg-2d` (`@h/svg-2d`)       | `elements/hydration/Svg2D.elements.tsx`     | przeglądarka (serwer: pusty kontener) |
| `@cis/tsx-web/controls/pointer-off` (`@c/pointer-off`)       | `controls/pointer-off.ts`                   | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/names` (`@c/d2/names`)             | `controls/d2/names.ts`                      | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/pi-fraction` (`@c/d2/pi-fraction`) | `controls/d2/pi-fraction.ts`                | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/view` (`@c/d2/view`)               | `controls/d2/view.ts`                       | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/stick` (`@c/d2/stick`)             | `controls/d2/stick.ts`                      | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/knob` (`@c/d2/knob`)               | `controls/d2/knob.ts`                       | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d2/pointer` (`@c/d2/pointer`)         | `controls/d2/pointer.ts`                    | przeglądarka                          |
| `@cis/tsx-web/controls/d3/names` (`@c/d3/names`)             | `controls/d3/names.ts`                      | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d3/view` (`@c/d3/view`)               | `controls/d3/view.ts`                       | serwer i przeglądarka                 |
| `@cis/tsx-web/controls/d3/pointer` (`@c/d3/pointer`)         | `controls/d3/pointer.ts`                    | przeglądarka                          |

Nowy kod w punktach wejścia dostępnych w przeglądarce nie może sięgać do `Deno.*` ani `node:`. Beczki `_ANY.ts` nie wolno importować w kodzie przeglądarki
(`partial-hydration-modules.ts` zatrzymuje start).

## Projekt użytkownika

Tak silnik rozpoznaje pliki w projekcie. Ścieżki liczone od katalogu pliku startowego `start.ts`:

- `web/routes/**/index.tsx` — strona; folder to adres
- `web/routes/**/index.css` — CSS tylko tej strony, warstwa `route`
- `web/routes/**/_layout.tsx` i `_layout.css` — rama tej strony i stron pod nią; ramy zagnieżdżają się od `web/routes/_layout.tsx` w głąb; warstwa `layout`
- `web/routes/**/_cluster.ts` — nazwa grupy nawigacji, która nie jest stroną: `export const cluster = RoutesCluster( { pos: "B", name: "Elementy", tag: "2" } )`; grupę wskazuje
  `pos`, nie folder; błąd przy starcie: dwie nazwy jednej grupy, nazwa grupy ze stroną albo bez żadnej strony pod nią
- `web/routes/**/_state.ts` — stan gałęzi czyli tej strony i stron pod nią (`sessionState` z `@cis/tsx-web/page/state`, zapis w `sessionStorage`); strona spoza gałęzi nie może go
  użyć
- folder w `web/routes/` zaczynający się od `_` nie jest adresem
- `web/assets/` — pliki podawane bez zmian; `web/assets/styles.css` dołączany do każdej strony, poza warstwami

Części leżą, gdzie chce użytkownik: w dowolnym miejscu katalogu projektu, poza `web/assets/`. Silnik znajduje je przez importy stron i ram, a rozpoznaje po końcówce nazwy:

- `**/*.hydration.{css|tsx}` — ożywiany komponent; warstwa `element`
- `**/*.element.{css|tsx}`, `**/*.elements.{css|tsx}` — elementy, czyli rozszerzenia HTML; warstwa `element`
- `**/*.pipe.{css|tsx}`, `**/*.pipes.{css|tsx}` — rury; warstwa `element`
- `**/*.fragment.{css|tsx}`, `**/*.fragments.{css|tsx}` — fragmenty; warstwa `fragment`
- `**/X.<wyróżnik>.<końcówka>.css`, np. `Section.children-preset.elements.css` — dodatkowy arkusz komponentu `X.<końcówka>.tsx`, w tej samej warstwie, po jego `X.<końcówka>.css`;
  gdy istnieje `X.<wyróżnik>.<końcówka>.tsx`, arkusz należy do niego. W paczce dodatkowe arkusze wpisuje się w `elements/parts.ts`.
- `_ANY.ts` — beczka z samymi reeksportami (dołącza tylko pliki eksportujące zaimportowane nazwy; niedozwolona w kodzie przeglądarki)

Rura (pipe) to rodzaj makra: pozwala uzyskać coś, pisząc coś innego, albo opisując to w jakimś języku (np. wzór w LaTeX, który rysuje KaTeX). Zapisuje się ją wyłącznie jako szablon
z tagiem (tagged template, ECMAScript), a nie jako dowolny komponent. Ma jedną z dwóch postaci:

- `` tag`treść` `` — bez parametrów, np. `` tec`const x = 1;` ``, `` tex`a^2 + b^2` ``
- `` tag( parametry… )`treść` `` — z parametrami, np. `` tec( "ts" )`const x = 1;` ``, `` tecs( { lang: "ts" } )`…` ``
- w obu postaciach treść może mieć wstawki `${…}`: zwykły JavaScript, liczony przed rurą, a wynik wchodzi do treści jako tekst, np. `` tec( "ts" )`const x = ${2 + 3};` `` →
  `const x = 5;`

Treść między odwrotnymi apostrofami jest w dowolnym wybranym języku (TypeScript, LaTeX…), a rura zamienia ją na węzeł JSX. Plik `.pipe.tsx` może obok rury eksportować komponent,
który ją rysuje (`Tec`, `Tex`), ale wejściem rury jest zawsze szablon z tagiem. Komponent, który przyjmuje tylko właściwości i dzieci, to element (`.element.tsx`), a nie rura.

Kolejność CSS, od najsłabszego do najsilniejszego (przy sporze wygrywa dalszy):

0. `@layer reset`: `core/page/normalize.css`, potem `core/page/reset.css` (podłoga: najsłabsza, każda dalsza warstwa z nią wygrywa)
1. `@layer shell`: `core/page/shell.css` i `core/routes/guidebar.css` z paczki
2. `@layer element` (dawniej `widget`): `*.element(s).css`, `*.hydration.css`, `*.pipe(s).css` oraz CSS `Tec`, `Tex` i elementów z paczki
3. `@layer fragment`: `*.fragment(s).css`
4. `@layer layout`: `web/routes/**/_layout.css`, od zewnętrznej ramy do wewnętrznej
5. `@layer route`: `web/routes/**/index.css`, tylko jedna strona
6. bez warstwy: `web/assets/styles.css`, na każdej stronie i ponad wszystkim

### `init` i `ConfigTSXWEB.toml`

- w `ConfigTSXWEB.toml` Klucze są po angielsku, komentarze po polsku.
- `init <page-name> [options]` obsługuje flagi: `--page-lang <lang-page>` (domyślnie `en-GB`), `--repo <repo-name>`, `--no-tip-vscode`, `--no-types`, `--no-git`, `--no-git-attr`,
  `--no-git-ignore`, `--no-git-hook-pre-commit`, `--keep-vendor` (lub tryb interaktywny `--ui`).
- Tworzy `deno.jsonc` tylko gdy w katalogu nie ma `deno.json` ani `deno.jsonc` (inaczej wypisuje brakujące wpisy). Zawsze ustawia `"nodeModulesDir": "none"`,
  `loader = "loader without node"`, styl `fmt` paczki i dodaje highlight.js oraz KaTeX w `start.ts` / `imports`.
- Strażnik `.githooks/pre-commit` łączony jest z `templates/githooks-pre-commit.sh` i `templates/githooks-no-npm.sh` (blokuje `package.json` oraz importy `npm:` i `node:` poza
  `types/` i `vendor/`).
- Klucze `ConfigTSXWEB.toml` (wszystkie opcjonalne): `lang`, `title`, `browser-imports`, `loader`, `CssDisabledNormalize` (domyślnie `false`), `CssDisabledHardReset` (domyślnie
  `false`), `GuideBarAxis` (`"Row"` — belki u góry, domyślnie; `"Col"` — kolumna z lewej otwierana przyciskiem w prawym górnym rogu, obok przełącznika motywu), `GuideBarColPinned`
  (domyślnie `false`; przy `"Col"` kolumna przypięta na starcie, pinezka w kolumnie zmienia to w przeglądarce), `StickyHeadings` (domyślnie `true`: nagłówki `Section` przyklejone
  przy przewijaniu; sekcję wyłącza `stickyDisabled`) oraz sekcja `[dev]` (`warn-only`, opcjonalny `loader`).
- Schemat dla edytora: `ConfigTSXWEB.schema.json` (z `core/config/config-schema.ts`). `init` i `fix-types` kopiują go do `types/`, a pierwsza linia `ConfigTSXWEB.toml` to
  `#:schema ./types/ConfigTSXWEB.schema.json` (bez sieci). Bez `types/` (`--no-types`) linia wskazuje kopię w JSR:
  `https://jsr.io/@cis/tsx-web/<wersja>/templates/types/ConfigTSXWEB.schema.json`. Działa w VS Code z rozszerzeniem Even Better TOML (`tamasfe.even-better-toml`, polecane przez
  `init`) albo Tombi.
- Kopię w paczce (`templates/types/ConfigTSXWEB.schema.json`) zapisuje `deno run --allow-read --allow-write scripts/config-schema.ts`; strażnik commitów sprawdza, czy jest
  aktualna.

## Publikacja i wydania

- **Workflow `.github/workflows/publish.yml`:** wyzwala się po wypchnięciu tagu `[0-9]+.[0-9]+.[0-9]+` lub `[0-9]+.[0-9]+.[0-9]+-*`. Weryfikuje dokładny format
  `^[0-9]+\.[0-9]+\.[0-9]+(-(alpha|beta|rc)\.[0-9]+)?$`, sprawdza przynależność commita do `origin/main`, parsuje `deno.jsonc` przez `@std/jsonc` i porównuje z `meta.json` na JSR
  (wersja niższa → błąd, istniejąca → pominięcie, nowsza → `deno fmt --check`, `deno lint`, `deno publish` z OIDC provenance). `concurrency: jsr-publish`
  (`cancel-in-progress: false`). Lokalnie nie publikujemy.
- **Grupy wersji:**
  - `X.Y.Z` — wydanie główne
  - `X.Y.Z-alpha.N` — wydanie koncepcyjne (duże zmiany)
  - `X.Y.Z-beta.N` — wydanie wstępne (kod i testy)
  - `X.Y.Z-rc.N` — wydanie z szlifami i dokumentacją częściową (dokumentacja to tylko `README.md` i `../branch_wiki/`; praca nad nią dopiero w `-rc`, chyba że autor poprosi
    wcześniej)
- **Skrypty wydaniowe (`scripts/bump-pub.ps1` dla PowerShell Core 7, `scripts/bump-pub.sh` dla MSYS2-UCRT64):** tryby `check`, `bump`, `next` oraz `-DryRun` / `--dry-run`. Wykonują
  kolejno: `deno fmt`, `deno check mod.ts`, `deno lint`, zmianę `version` w `deno.jsonc`/`deno.json` (z zachowaniem komentarzy, BOM i końców wierszy),
  `deno publish --dry-run --allow-dirty`, `git add -A`, `git commit --allow-empty -m "<wersja>"`, `git tag -a "<wersja>" -m "<wersja>"`, `git push --follow-tags origin main`.

  ```powershell
  pwsh ./scripts/bump-pub.ps1 check
  pwsh ./scripts/bump-pub.ps1 bump -DryRun
  pwsh ./scripts/bump-pub.ps1 bump
  pwsh ./scripts/bump-pub.ps1 next
  ```

  ```sh
  ./scripts/bump-pub.sh check
  ./scripts/bump-pub.sh bump --dry-run
  ./scripts/bump-pub.sh bump
  ./scripts/bump-pub.sh next
  ```

- **Ostrzeżenie `unanalyzable-dynamic-import`** w `core/paths/import-file.ts` podczas `deno publish --dry-run` jest zamierzone (`import( file.href )`).
- **Gałąź `dist` (dla esm.sh):** osierocona gałąź bez wspólnej historii z `main`. Założenie raz (git ≥ 2.42):

  ```powershell
  git worktree add --orphan -b dist ..\<folder-roboczy-dist>
  cd ..\<folder-roboczy-dist>
  git commit --allow-empty -m "dist: start"
  git push -u origin dist
  ```

### Zabawy z Git

Starszy git (sprawdź: `git --version`): zamiast pierwszego wiersza `git worktree add --detach ..\branch_dist`, potem w `..\branch_dist`: `git switch --orphan dist`.

Adres w esm.sh: `https://esm.sh/gh/mod-by-cis/tsx-web@dist`.

### Biblioteki dla `Tec` i `Tex`

highlight.js i KaTeX na razie podaje projekt: `init` wpisuje je do każdego nowego projektu i już o nie nie pyta.

---

---

---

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
- punkt wejścia `/web` do używania tsx-web bez Deno, np. w samej przeglądarce przez `https://esm.sh/jsr/@cis/tsx-web@…/web`; plan na przyszłość, po celu 1 (własny loader w WASM).
  Wymaga: adaptera `HostFs` przez `fetch` (interfejs jest już w `core/paths/fs.ts`; w `core/` nie ma już `Deno.readDir`/`readTextFile`), zamiany TSX na JS w WASM zamiast `tsgo`,
  adresów stron po stronie przeglądarki (np. Service Worker) zamiast `Deno.serve`. Nazwa `/web` nie zderza się z folderem `web/`: to adres w paczce, a `web/` to folder w projekcie
  użytkownika. Wtedy całą paczkę można zaznaczyć w JSR jako zgodną z przeglądarkami
