<!--
  @project-metadata
  @path ./README.md
  @author Jan Roman Cisowski
  @see https://orcid.org/0009-0009-2907-3792
  @see https://github.com/mod-by-cis/tsx-web
  @description Opis paczki @cis/tsx-web dla JSR i GitHuba.
-->

# 🌐 TSX-WEB

![@cis/tsx-web]([assets/social-preview.png](https://raw.githubusercontent.com/wiki/mod-by-cis/tsx-web/assets/social-preview.png))

[![TSX-WEB](https://img.shields.io/badge/TSX--WEB-9F88FA?style=flat&logo=typescript&logoColor=white)](https://raw.githubusercontent.com/mod-by-cis/tsx-web/refs/heads/main/mod.ts)[![next](https://img.shields.io/badge/next-0c3a57?style=flat)](https://raw.githubusercontent.com/mod-by-cis/tsx-web/refs/heads/main/mod.ts)
[![JSR](https://jsr.io/badges/@cis/tsx-web)](https://jsr.io/@cis/tsx-web)
[![GitHub Release](https://img.shields.io/github/v/release/mod-by-cis/tsx-web?label=GitHub&logo=github&logoColor=white&color=0c3a57)](https://github.com/mod-by-cis/tsx-web/releases/latest)
[![JSDelivr](https://img.shields.io/badge/jsDelivr-CDN-0C3A57?logo=jsdelivr&logoColor=white)](https://cdn.jsdelivr.net/gh/mod-by-cis/tsx-web/)
[![POL](https://img.shields.io/badge/Przewodnik--POL-0C4465?logo=readthedocs&logoColor=white)](https://github.com/mod-by-cis/tsx-web/wiki/Czym-jest-TSX-WEB)
[![ENG](https://img.shields.io/badge/Guide--ENG-0C4465?logo=readthedocs&logoColor=white)](https://github.com/mod-by-cis/tsx-web/wiki/What-is-TSX-WEB)

**Strony internetowe w HTML, CSS, TypeScript i Preact. Bez etapu budowania.**

✍️ Piszesz. 💾 Zapisujesz. 👀 Od razu widzisz stronę w przeglądarce.

## 📚 Dokumentacja

|                  | Po polsku                                                                             | In English                                                                          |
| ---------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 🏠 Wiki          | [Czym jest TSX-WEB](https://github.com/mod-by-cis/tsx-web/wiki/Czym-jest-TSX-WEB)     | [What is TSX-WEB](https://github.com/mod-by-cis/tsx-web/wiki/What-is-TSX-WEB)       |
| 👣 Krok po kroku | [Pierwsza strona](https://github.com/mod-by-cis/tsx-web/wiki/Pierwsza-strona)         | [First site](https://github.com/mod-by-cis/tsx-web/wiki/First-site)                 |
| 🎨 Przykłady     | [Przykłady ożywiania](https://github.com/mod-by-cis/tsx-web/wiki/Przykłady-ożywiania) | [Hydration examples](https://github.com/mod-by-cis/tsx-web/wiki/Hydration-examples) |
| 🧰 Polecenia     | [Polecenia](https://github.com/mod-by-cis/tsx-web/wiki/Polecenia)                     | [Commands](https://github.com/mod-by-cis/tsx-web/wiki/Commands)                     |
| 🎯 Cele          | [Cele](https://github.com/mod-by-cis/tsx-web/wiki/Cele)                               | [Goals](https://github.com/mod-by-cis/tsx-web/wiki/Goals)                           |

## ✨ Co dostajesz

- 🚀 **Nowoczesny zestaw:** TypeScript i TSX z podpowiedziami w edytorze, a na stronie lekki [Preact](https://preactjs.com) i jego sygnały.
- 📦 **Projekt jedną komendą:** `init` tworzy gotowy do pracy projekt: ustawienia, pierwszą stronę, git i strażnika przed commitem.
- ⚡ **Bez budowania:** TSX-WEB sam zamienia TypeScript na JavaScript dla przeglądarki. Zapisujesz plik, a strona przeładowuje się sama.
- 📁 **Folder to adres:** `web/routes/koty/index.tsx` to strona `/koty`. Ramy `_layout.tsx` i stan `_state.ts` obejmują całą gałąź stron.
- 🏝️ **Ożywianie tylko tam, gdzie trzeba:** serwer rysuje całą stronę, a w przeglądarce ożywają tylko pliki `.hydration.tsx`. Także z `<canvas>`, three.js i SVG.
- 🧪 **Rury do kodu i wzorów:** `` tec( "ts" )`const x = 1;` `` pokazuje kod w kolorach, a `` tex`\pi r^2` `` rysuje wzór.
- 🩺 **Błędy widać od razu:** w trybie pisania błąd pokazuje się na stronie, `doctor` sprawdza projekt bez serwera, a `ErrorBoundary` zamyka błąd w jednym miejscu.
- 🌍 **Gotowe na GitHub Pages:** `deno task ghpages` zapisuje stronę jako zwykłe pliki.
- 🚫 **Bez Node i npm:** działa w Deno; Ende i własne środowisko w WebAssembly są w przygotowaniu.

## 🚀 Start

```sh
deno run -A --reload jsr:@cis/tsx-web init moja-strona
cd moja-strona
deno task dev
```

`init` zadaje dziesięć pytań; na każde wystarczy Enter. Bez nazwy dodaje TSX-WEB do projektu w bieżącym folderze i niczego nie nadpisuje.

💡 `init` uruchomione z dysku, np. `deno run -A ../tsx-web/mod.ts init proba`, wpisuje do `deno.jsonc` także `links` do tej lokalnej paczki. Projekt działa wtedy bez JSR.

## 🗂️ Jak wygląda projekt

```
moja-strona/
  deno.jsonc            polecenia i adresy bibliotek
  ConfigTSXWEB.toml    ustawienia strony
  start.ts             plik startowy
  web/
    routes/            strony: folder to adres
    assets/            pliki podawane bez zmian, np. styles.css
  code/                Twoje części: elementy, fragmenty, rury, komponenty ożywiane
```

Części możesz trzymać w dowolnym folderze poza `web/assets/`. Silnik rozpoznaje je po końcówce nazwy: `.element.tsx`, `.fragment.tsx`, `.pipe.tsx`, `.hydration.tsx`. Więcej:
[Pliki projektu](https://github.com/mod-by-cis/tsx-web/wiki/Pliki-projektu).

## 🧰 Polecenia

W projekcie:

| Polecenie              | Co robi                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| 🔁 `deno task dev`     | serwer do pisania: przeładowanie po zapisie, błędy na stronie, `/__parts` z podglądem części |
| 🌐 `deno task start`   | serwer pod stałym adresem                                                                    |
| 📤 `deno task ghpages` | zwykłe pliki w `dist/`; dla podadresu ustaw `BASE=/nazwa-repozytorium/`                      |

Z paczki, `deno run -A jsr:@cis/tsx-web …`:

| Polecenie                                   | Co robi                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| 📦 `init [nazwa]`                           | nowy projekt albo dodanie do istniejącego                                           |
| ✏️ `new <rodzaj> <ścieżka>`                 | nowy plik z szablonu: `page`, `layout`, `state`, `element`, `fragment`, `hydration` |
| 🗺️ `routes`                                 | mapa stron w terminalu                                                              |
| 🩺 `doctor`                                 | wszystkie sprawdzenia bez uruchamiania serwera                                      |
| 📚 `libs [słowo]`                           | co można zaimportować z bibliotek zestawu, z gotową linią importu                   |
| 🔍 `check-remap`, 🔧 `fix-remap`            | porównanie `deno.jsonc` ze spisem bibliotek, poprawka                               |
| 🧩 `fix-types`                              | odświeżenie `types/` dla edytora                                                    |
| 📈 `outdated`                               | biblioteki, które mają nowsze wersje                                                |
| 📋 `list`, ⏹️ `stop <port>` albo `stop all` | działające serwery TSX-WEB, zatrzymanie                                             |

Szczegóły każdego polecenia: [Polecenia](https://github.com/mod-by-cis/tsx-web/wiki/Polecenia).

## 🧩 Co można importować

| Adres                              | Co daje                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| `@cis/tsx-web/routes/guidebar`     | `RoutesGuide`: miejsce strony w nawigacji                          |
| `@cis/tsx-web/routes/bindtitle`    | `Title`: nagłówek z kotwicą                                        |
| `@cis/tsx-web/page/hydration`      | `hydrate`: komponent, który ożywa w przeglądarce                   |
| `@cis/tsx-web/page/state`          | `sessionState`: sygnał, który przetrwa przejście na inną stronę    |
| `@cis/tsx-web/page/error-boundary` | `ErrorBoundary`: błąd w środku nie psuje reszty strony             |
| `@cis/tsx-web/pipes/tec`           | `tec`, `tecs`: kod z kolorami                                      |
| `@cis/tsx-web/pipes/tex`           | `tex`, `texBlock`: wzory                                           |
| `@cis/tsx-web/elements/table`      | `Table`, `Box`, `Row`, `Col`, `repeat`: siatka do układania strony |
| `@cis/tsx-web/elements/title`      | `TitleSection`, `TitleArticle`: nagłówek razem z treścią           |

🎨 CSS każdej części trafia tylko na strony, które jej używają.

🧭 Te części działają w Deno i w przeglądarce, w komponentach ożywianych. Wyjątki: `pipes/tex` i `routes/guidebar` działają tylko na serwerze.

📚 Biblioteki z zestawu (Preact, sygnały, KaTeX, highlight.js) mają w `deno.jsonc` także drugą nazwę z przedrostkiem `@cis/tsx-web/remap/`, np. `@cis/tsx-web/remap/preact/hooks`.
Od razu widać, że pochodzą z zestawu TSX-WEB. Wersje ustala TSX-WEB, a silnik przy starcie sprawdza, czy się zgadzają.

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

| Klucz               | Co ustawia                                                                        |
| ------------------- | --------------------------------------------------------------------------------- |
| `lang`              | język strony                                                                      |
| `title`             | tytuł strony, która nie eksportuje własnego `title`                               |
| `browser-imports`   | biblioteki z `deno.jsonc` dostępne w przeglądarce                                 |
| `loader`            | `"@deno/loader with node:fs"` albo `"loader without node"` (wymaga TypeScriptu 7) |
| `[dev]` `warn-only` | tylko w `deno task dev`: błędy, które mają być ostrzeżeniem, np. `"guide"`        |

Wszystkie klucze i ich wartości: [Ustawienia](https://github.com/mod-by-cis/tsx-web/wiki/Ustawienia-ConfigTSXWEB).

## 🛠️ Praca nad paczką

Raz po sklonowaniu repozytorium włącz strażnika, który przed każdym commitem sprawdza `deno fmt` i `deno lint`:

```sh
git config core.hooksPath .githooks
```

Dokumentacja jest w osobnym repozytorium wiki: `git clone https://github.com/mod-by-cis/tsx-web.wiki.git book`.

## 📝 Definicje typów

Pliki z `types/` pozwalają edytorowi podpowiadać funkcje Deno, Ende, Preacta i sygnałów, z opisami po polsku. `init` je kopiuje, a `fix-types` odświeża. Autorami tych definicji są
twórcy Deno, Ende i Preacta, licencja [MIT](./types/LICENSE-MIT.txt). Więcej: [Definicje typów](https://github.com/mod-by-cis/tsx-web/wiki/Definicje-typów).

## 🏷️ Skąd nazwa

Piszesz w plikach **TSX**, a **web** to zarazem strona internetowa i **Web**Assembly.

## 📜 Licencja

[MPL-2.0](./LICENSE)
