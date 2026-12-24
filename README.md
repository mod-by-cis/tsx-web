<!--
  @project-metadata
  @path ./README.md
  @author Jan Roman Cisowski
  @see https://orcid.org/0009-0009-2907-3792
  @see https://github.com/mod-by-cis/tsx-web
  @description Opis paczki @cis/tsx-web dla JSR i GitHuba.
-->

# 🌐 TSX-WEB

![@cis/tsx-web](https://raw.githubusercontent.com/wiki/mod-by-cis/tsx-web/assets/social-preview.png)

[![TSX-WEB](https://img.shields.io/badge/TSX--WEB-9F88FA?style=flat&logo=typescript&logoColor=white)](https://raw.githubusercontent.com/mod-by-cis/tsx-web/refs/heads/main/mod.ts)
[![next](https://img.shields.io/badge/next-0c3a57?style=flat)](https://raw.githubusercontent.com/mod-by-cis/tsx-web/refs/heads/main/mod.ts)
[![JSR](https://jsr.io/badges/@cis/tsx-web)](https://jsr.io/@cis/tsx-web)
[![GitHub Release](https://img.shields.io/github/v/release/mod-by-cis/tsx-web?label=GitHub&logo=github&logoColor=white&color=0c3a57)](https://github.com/mod-by-cis/tsx-web/releases/latest)
[![JSDelivr](https://img.shields.io/badge/jsDelivr-CDN-0C3A57?logo=jsdelivr&logoColor=white)](https://cdn.jsdelivr.net/gh/mod-by-cis/tsx-web/)
[![POL](https://img.shields.io/badge/Przewodnik--POL-0C4465?logo=readthedocs&logoColor=white)](https://github.com/mod-by-cis/tsx-web/wiki/Czym-jest-TSX-WEB)
[![ENG](https://img.shields.io/badge/Guide--ENG-0C4465?logo=readthedocs&logoColor=white)](https://github.com/mod-by-cis/tsx-web/wiki/What-is-TSX-WEB)

**Strony internetowe w HTML, CSS, TypeScript i Preact. Bez etapu budowania.**

✍️ Piszesz. 💾 Zapisujesz. 👀 Od razu widzisz stronę w przeglądarce.

## 📚 Dokumentacja

|                  | Po polsku                                                                                     | In English                                                                            |
| ---------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 🏠 Wiki          | [Czym jest TSX-WEB](https://github.com/mod-by-cis/tsx-web/wiki/Czym-jest-TSX-WEB)             | [What is TSX-WEB](https://github.com/mod-by-cis/tsx-web/wiki/What-is-TSX-WEB)         |
| 👣 Krok po kroku | [Pierwsza strona](https://github.com/mod-by-cis/tsx-web/wiki/Pierwsza-strona)                 | [First site](https://github.com/mod-by-cis/tsx-web/wiki/First-site)                   |
| 🧱 Elementy      | [Elementy](https://github.com/mod-by-cis/tsx-web/wiki/Elementy)                               | [Elements](https://github.com/mod-by-cis/tsx-web/wiki/Elements)                       |
| 🕹️ Kontrole      | [Kontrole widoku](https://github.com/mod-by-cis/tsx-web/wiki/Kontrole-widoku)                 | [View controls](https://github.com/mod-by-cis/tsx-web/wiki/View-controls)             |
| 🎨 Przykłady     | [Przykłady ożywiania](https://github.com/mod-by-cis/tsx-web/wiki/Przykłady-ożywiania)         | [Hydration examples](https://github.com/mod-by-cis/tsx-web/wiki/Hydration-examples)   |
| 🧪 Starter       | [Przykładowy projekt](https://github.com/mod-by-cis/tsx-web/wiki/Przykładowy-projekt-starter) | [Example project](https://github.com/mod-by-cis/tsx-web/wiki/Example-project-starter) |
| 🧰 Polecenia     | [Polecenia](https://github.com/mod-by-cis/tsx-web/wiki/Polecenia)                             | [Commands](https://github.com/mod-by-cis/tsx-web/wiki/Commands)                       |
| 🎯 Cele          | [Cele](https://github.com/mod-by-cis/tsx-web/wiki/Cele)                                       | [Goals](https://github.com/mod-by-cis/tsx-web/wiki/Goals)                             |

## ✨ Co dostajesz

- 🚀 **Nowoczesny zestaw:** TypeScript i TSX z podpowiedziami w edytorze, a na stronie lekki [Preact](https://preactjs.com) i jego sygnały.
- 📦 **Projekt jedną komendą:** `init` tworzy gotowy do pracy projekt: ustawienia, pierwszą stronę, git i strażnika przed commitem. Menu w terminalu: `--ui`.
- ⚡ **Bez budowania:** TSX-WEB sam zamienia TypeScript na JavaScript dla przeglądarki. Zapisujesz plik, a strona przeładowuje się sama.
- 📁 **Folder to adres:** `web/routes/koty/index.tsx` to strona `/koty`. Ramy `_layout.tsx` i stan `_state.ts` obejmują całą gałąź stron.
- 🏝️ **Ożywianie tylko tam, gdzie trzeba:** serwer rysuje całą stronę, a w przeglądarce ożywają tylko pliki `.hydration.tsx`. Także z `<canvas>`, three.js i SVG.
- 🧱 **Gotowe elementy:** `Section`, `Table`, `Cockpit` z szufladami, przyciski, suwaki, pola, kółko ruchu i pokrętło, płótna `Canvas2D` i `Canvas3D`, SVG z widokiem 2D `Svg2D`.
- 🕹️ **Kontrole widoku 2D i 3D:** przesuwanie, obrót i przybliżanie pod suwaki, przyciski, mysz i dotyk, z blokadami `offMov` i `offRot`.
- 🧪 **Rury do kodu i wzorów:** `` tec( "ts" )`const x = 1;` `` pokazuje kod w kolorach, a `` tex`\pi r^2` `` rysuje wzór.
- 🩺 **Błędy widać od razu:** w trybie pisania błąd pokazuje się na stronie, `doctor` sprawdza projekt bez serwera, a `ErrorBoundary` zamyka błąd w jednym miejscu.
- 🌍 **Gotowe na GitHub Pages:** `deno task ghpages` zapisuje stronę jako zwykłe pliki.
- 🚫 **Bez Node i npm:** działa w Deno, domyślny loader nie używa ani jednego modułu `node:`; Ende i własne środowisko w WebAssembly są w przygotowaniu.

## 🚀 Start

Z menu w terminalu:

```sh
deno run -A jsr:@cis/tsx-web --ui --lang pl
```

Albo od razu z flagami:

```sh
deno run -A jsr:@cis/tsx-web init "Moja strona" --repo moja-strona --page-lang pl
cd moja-strona
deno task dev
```

Pierwszy napis to nazwa strony głównej, a `--repo` to nowy folder. Bez `--repo` `init` dodaje TSX-WEB do bieżącego folderu i niczego nie nadpisuje. Domyślny loader potrzebuje
TypeScriptu 7, np. z rozszerzenia VS Code: [Nowy projekt](https://github.com/mod-by-cis/tsx-web/wiki/Nowy-projekt).

💡 `init` uruchomione z dysku, np. `deno run -A ../tsx-web/mod.ts init "Próba" --repo proba`, wpisuje do `deno.jsonc` także `links` do tej lokalnej paczki. Projekt działa wtedy bez
JSR.

📂 Gotowy projekt z kilkoma stronami: [tsx-web-demo-starter](https://github.com/mod-by-cis/tsx-web-demo-starter), opublikowany pod
<https://mod-by-cis.github.io/tsx-web-demo-starter/>. W tym repozytorium jest submodułem w `demos/starter/`.

## 🗂️ Jak wygląda projekt

```
moja-strona/
  deno.jsonc           polecenia, skróty i adresy bibliotek
  ConfigTSXWEB.toml    ustawienia strony
  start.ts             plik startowy
  web/
    routes/            strony: folder to adres
    assets/            pliki podawane bez zmian, np. styles.css
  types/               definicje typów dla edytora
```

Własne części możesz trzymać w dowolnym folderze poza `web/assets/`. Silnik rozpoznaje je po końcówce nazwy: `.element(s).tsx`, `.fragment(s).tsx`, `.pipe(s).tsx`,
`.hydration.tsx`. Więcej: [Pliki projektu](https://github.com/mod-by-cis/tsx-web/wiki/Pliki-projektu).

## 🧰 Polecenia

W projekcie:

| Polecenie              | Co robi                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| 🔁 `deno task dev`     | serwer do pisania: przeładowanie po zapisie, błędy na stronie, `/__parts` z podglądem części |
| 🌐 `deno task start`   | serwer pod stałym adresem                                                                    |
| 📤 `deno task ghpages` | zwykłe pliki w `dist/`; dla podadresu ustaw `BASE=/nazwa-repozytorium/`                      |
| 🧭 `deno task x …`     | polecenia paczki w wersji z tego projektu, np. `deno task x doctor`, `deno task x --ui`      |

Z paczki, `deno run -A jsr:@cis/tsx-web …`:

| Polecenie                                   | Co robi                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| 📦 `init [nazwa] [--repo folder]`           | nowy projekt albo dodanie do istniejącego                                           |
| ✏️ `new <rodzaj> <ścieżka>`                 | nowy plik z szablonu: `page`, `layout`, `state`, `element`, `fragment`, `hydration` |
| 🗺️ `routes`                                 | mapa stron w terminalu                                                              |
| 🩺 `doctor`                                 | wszystkie sprawdzenia bez uruchamiania serwera                                      |
| 📚 `libs [słowo]`                           | co można zaimportować z bibliotek zestawu, z gotową linią importu                   |
| 🔍 `check-remap`, 🔧 `fix-remap`            | porównanie `deno.jsonc` ze spisem bibliotek, poprawka                               |
| 🧩 `fix-types`                              | odświeżenie `types/` dla edytora                                                    |
| 📈 `outdated` (`old`)                       | biblioteki, które mają nowsze wersje                                                |
| 📋 `list`, ⏹️ `stop <port>` albo `stop all` | działające serwery TSX-WEB, zatrzymanie                                             |

Flagi globalne: `--ui` (menu), `--lang <en|pl>`, `--dry-run`, `-h`/`--help`, `-v`/`--version`. Szczegóły każdego polecenia:
[Polecenia](https://github.com/mod-by-cis/tsx-web/wiki/Polecenia).

## 🧩 Co można importować

| Adres                              | Co daje                                                         |
| ---------------------------------- | --------------------------------------------------------------- |
| `@cis/tsx-web/routes/guidebar`     | `RoutesGuide`, `RoutesCluster`: miejsce w nawigacji             |
| `@cis/tsx-web/page/hydration`      | `hydrate`: komponent, który ożywa w przeglądarce                |
| `@cis/tsx-web/page/state`          | `sessionState`: sygnał, który przetrwa przejście na inną stronę |
| `@cis/tsx-web/page/error-boundary` | `ErrorBoundary`: błąd w środku nie psuje reszty strony          |
| `@cis/tsx-web/page/class-names`    | `cx`: łączy nazwy klas CSS                                      |

`init` dopisuje do `deno.jsonc` cztery skróty grup:

| Skrót | Grupa                                                   | Części                                                                                                                           |
| ----- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `@u/` | `elements/universal/`: działają wszędzie                | `section`, `table`, `p`, `href-list`, `cockpit`, `button`, `label`, `input`, `checkbox`, `slider`, `stick`, `knob`               |
| `@h/` | `elements/hydration/`: działają w ożywianym komponencie | `canvas-3d`, `canvas-2d`, `svg-2d`                                                                                               |
| `@p/` | `pipes/`: rury                                          | `tec` (`tec`, `tecs`, `Tec`), `tex` (`tex`, `texBlock`, `Tex`)                                                                   |
| `@c/` | `controls/`: kontrole widoku                            | `pointer-off`, `d2/names`, `d2/pi-fraction`, `d2/view`, `d2/stick`, `d2/knob`, `d2/pointer`, `d3/names`, `d3/view`, `d3/pointer` |

Przykład: `import { Section } from "@u/section";` to to samo co `import { Section } from "@cis/tsx-web/elements/universal/section";`. Pełna lista:
[Co można importować](https://github.com/mod-by-cis/tsx-web/wiki/Co-można-importować).

🎨 CSS każdej części trafia tylko na strony, które jej używają.

🧭 Części działają w Deno i w przeglądarce, w komponentach ożywianych. Wyjątki: `pipes/tex` i `routes/guidebar` działają tylko na serwerze, a `@h/…` rysuje się dopiero w
przeglądarce.

📚 Biblioteki z zestawu (Preact, sygnały, KaTeX, highlight.js, three.js) mają w `deno.jsonc` także drugą nazwę z przedrostkiem `@cis/tsx-web/remap/`, np.
`@cis/tsx-web/remap/preact/hooks`. Od razu widać, że pochodzą z zestawu TSX-WEB. Wersje ustala TSX-WEB, a silnik przy starcie sprawdza, czy się zgadzają.

## 🧪 Rury (pipes)

Rura to rodzaj makra: dostajesz coś, pisząc coś innego albo opisując to w jakimś języku. Wzór w LaTeX staje się narysowanym wzorem, a kod programu blokiem w kolorach.

Rura to zawsze szablon z tagiem (tagged template):

| Postać                            | Przykład                                                   |
| --------------------------------- | ---------------------------------------------------------- |
| `` tag`treść` ``                  | `` tec`const x = 1;` ``, `` tex`a^2 + b^2` ``              |
| `` tag( parametry… )`treść` ``    | `` tec( "ts" )`const x = 1;` ``                            |
| każda z nich, ze wstawkami `${…}` | `` tec( "ts" )`const x = ${2 + 3};` `` daje `const x = 5;` |

Wstawka `${…}` to zwykły JavaScript: liczy się przed rurą, a wynik wchodzi do treści jako tekst. Komponent z samymi właściwościami to element, nie rura.

## ⚙️ ConfigTSXWEB.toml

| Klucz                                          | Co ustawia                                                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `lang`                                         | język strony                                                                                   |
| `title`                                        | tytuł strony, która nie eksportuje własnego `title`                                            |
| `browser-imports`                              | biblioteki z `deno.jsonc` dostępne w przeglądarce                                              |
| `loader`                                       | domyślnie `"loader without node"` (TypeScript 7); albo `"@deno/loader with node:fs"`           |
| `CssDisabledNormalize`, `CssDisabledHardReset` | `true` wyłącza `normalize.css` albo `reset.css` w warstwie `reset`                             |
| `GuideBarAxis`, `GuideBarColPinned`            | nawigacja: `"Row"` (belki u góry) albo `"Col"` (kolumna z lewej), przypięta na starcie lub nie |
| `StickyHeadings`                               | nagłówki `Section` zostają u góry przy przewijaniu                                             |
| `[dev]` `warn-only`, `[dev]` `loader`          | tylko w `deno task dev`: błędy, które mają być ostrzeżeniem, i loader do testów                |

Wszystkie klucze i ich wartości: [Ustawienia](https://github.com/mod-by-cis/tsx-web/wiki/Ustawienia-ConfigTSXWEB).

## 🛠️ Praca nad paczką

Klonowanie razem z przykładowym projektem i włączenie strażnika, który przed każdym commitem sprawdza `deno fmt` i `deno lint`:

```sh
git clone --recurse-submodules https://github.com/mod-by-cis/tsx-web.git
cd tsx-web
git config core.hooksPath .githooks
```

Dokumentacja jest w osobnym repozytorium wiki: `git clone https://github.com/mod-by-cis/tsx-web.wiki.git`. Więcej:
[Praca nad TSX-WEB](https://github.com/mod-by-cis/tsx-web/wiki/Repozytorium).

## 📝 Definicje typów

Pliki z `types/` pozwalają edytorowi podpowiadać funkcje Deno, Ende, Preacta, sygnałów i części TSX-WEB (także pod skrótami `@u/`, `@h/`, `@p/`, `@c/`), z opisami po polsku. `init`
je kopiuje, a `fix-types` odświeża. Autorami definicji Deno, Ende i Preacta są ich twórcy, licencja [MIT](./types/LICENSE-MIT.txt). Więcej:
[Definicje typów](https://github.com/mod-by-cis/tsx-web/wiki/Definicje-typów).

## 🏷️ Skąd nazwa

Piszesz w plikach **TSX**, a **web** to zarazem strona internetowa i **Web**Assembly.

## 📜 Licencja

[MPL-2.0](./LICENSE)
