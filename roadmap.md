<!--
  @project-metadata
  Path: roadmap.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# 🗺️ Mapa drogi tsx-web

Notatki dla nas: o czym myślimy, co już ustaliliśmy i co jest otwarte. To nie jest obietnica wydania.

Oznaczenia:

- ✅ ustalone
- 💭 pomysł do omówienia
- ❓ otwarte pytanie
- 🔎 fakt sprawdzony w źródle (link w sekcji „Źródła”)

## 🥇 Priorytet

- ✅ 🚫 Node: zakaz. Żadnych modułów `node:`, npm ani narzędzi Node.
- ✅ Wybór loadera zniknie, gdy nasz loader bez Node będzie niezawodny.

## 1️⃣ Nowy projekt: dwa wybory

Przy `init` wybieramy dwie niezależne rzeczy.

```
               nowy projekt
             ↙              ↘
gdzie ma działać         co pośredniczy
├─ gh-pages i inne       ├─ stan obecny
├─ offline: localhost    ├─ ewentualnie Deno / Ende
└─ wifi: 0.0.0.0 + IP    └─ docelowo WASM
```

### 1a. Gdzie ma działać

💭 Pole w `ConfigTSXWEB.toml`, np.:

```toml
[publish]
target = "github-pages"
```

- **gh-pages i inne (statycznie):** GitHub Pages działa już dziś (`deno task ghpages`). Kandydaci: Cloudflare Pages, Netlify, GitLab Pages. Każdy różni się adresem bazowym
  (`BASE`), plikami pomocniczymi i stroną 404. `init` dawałby gotowy plik automatyzacji dla wybranego celu.
- **offline: localhost (`127.0.0.1`):** tylko ten komputer. Tak działa dziś `deno task dev`.
- **wifi (`0.0.0.0` + IP):** serwer w całej sieci domowej. Wypisuje adres do wpisania na telefonie, np. `http://192.168.1.23:8000/`. Ostrzega, że Windows zapyta o zgodę w zaporze.
- **dynamicznie, za darmo:** 🔎 Deno Deploy ma być wyłączone w kwietniu 2027. Inni kandydaci: Render, Railway.

❓ Jeden `target` czy lista, żeby publikować w kilku miejscach naraz?

### 1b. Co pośredniczy

- **stan obecny:** Deno + jeden z dwóch loaderów: `"@deno/loader with node:fs"` albo `"loader without node"` (`tsgo`).
- **ewentualnie Deno / Ende:** Ende to fork Deno bez Node. Ma nadal silnik V8, więc JS wykonuje tak samo jak Deno.
- **docelowo WASM:** własny loader w Rust (cel 1), potem własne środowisko.

## 2️⃣ Loader: droga do WASM

Kroki w kolejności:

1. 💭 **Domyślny loader.** Dziś, gdy w `ConfigTSXWEB.toml` brak pola `loader`, wybierany jest `"@deno/loader with node:fs"` (`DEFAULT_CONFIG` w `core/config/project.ts`). To kłóci
   się z 🚫 Node. Zmiana wymaga, by `init` i `doctor` sprawdzały, czy jest TypeScript 7, bo `"loader without node"` uruchamia `tsgo`.
2. 💭 **Kontrakt loadera w pamięci.** Dziś (`core/loader/select.ts`):

   ```ts
   type Transpile = ( modules: readonly string[] ) => Promise<ReadonlyMap<string, string>>;
   ```

   Loader dostaje adresy i sam czyta pliki. Pomysł: loader dostaje **treść** pliku i zwraca JS oraz listę importów. Odczyt plików zostaje poza loaderem. Taki kontrakt przyda się
   każdemu loaderowi: obecnym, TypeScript w WASM i naszemu w Rust.
3. 💭 **Krok pośredni: TypeScript 7.1 w WASM.** 🔎 TypeScript 7.1 jest stabilny od 17 grudnia 2026. Ma eksperymentalną paczkę `@typescript/typescript-wasip1-wasm` z plikiem
   `lib/tsc.wasm` do przeglądarek i środowisk WASI. Można go wczytać jako bibliotekę albo uruchomić jako polecenie WASI. Do sprawdzenia na małym teście:
   - czy działa z małym, własnym pośrednikiem WASI (`wasip1`) bez `node:wasi`;
   - jak pobrać paczkę bez narzędzia npm (np. jak w workflow `dot-gener`: plik z rejestru przez `curl`);
   - czy zamienia jeden plik w pamięci bez wczytywania całego projektu;
   - ile waży plik `.wasm`;
   - czy zwraca listę importów.
4. 💭 **Cel: własny loader w Rust → WASM.** Tylko usuwa typy i zamienia JSX. Pełne sprawdzanie typów zostaje w edytorze i w `doctor`.

❓ Gotowy parser `oxc` (crates.io) czy własny transpiler? Uwaga: importy użyte tylko jako typy muszą zniknąć z wyniku, inaczej przeglądarka spróbuje je pobrać.

## 3️⃣ Ożywianie wysp

Dziś (`core/page/partial-hydration-runtime.ts`): wszystkie wyspy ożywają naraz, zaraz po załadowaniu strony, przez prawdziwe `preact.hydrate`. Propsy idą jako JSON.

- 💭 **Chwila ożywiania:** `"load"`, `"idle"`, `"visible"`, `"interaction"`. Trzeci argument `hydrate` to dziś funkcja `prepare`. Pomysł: trzeci argument to funkcja (jak dziś) albo
  obiekt `{ prepare, when }`.
- 💭 **`<link rel="modulepreload">`:** tylko dla wysp z `"load"`. Dla pozostałych lista modułów w atrybucie wyspy i pobieranie dopiero, gdy wyspa się zbliża. Inaczej leniwe
  ożywianie nic nie da.

## 4️⃣ SSR bez Deno

❓ Kto wykona JavaScript (komponenty Preacta, `_state.ts`) na serwerze, gdy nie będzie Deno?

O szybkości decyduje JIT: silnik zamienia gorący kod JS w kod maszynowy w trakcie pracy. Silnik JS skompilowany do WASM nie może tego zrobić, więc działa jako interpreter.

### Z JIT

| Droga                                                 | Kto wykonuje JS                         | ✅ Mocne strony                                                                                         | ⚠️ Słabe strony                                                                                                                           |
| ----------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Deno lub Ende jako gospodarz, WASM robi resztę** | V8                                      | kod Preacta bez zmian; można zaczynać krok po kroku od dzisiejszego silnika                             | nadal potrzebny Deno lub Ende; Ende to fork Deno, więc nie daje pełnej niezależności; potrzebny pośrednik między WASM a JS                |
| **C. SSR w przeglądarce (Service Worker)**            | silnik przeglądarki                     | nic do instalowania; pasuje do `/web`                                                                   | nie ma serwera: działa tylko w otwartej przeglądarce, roboty i `curl` nic nie dostaną bez eksportu statycznego; JSPI dopiero od Safari 27 |
| **D1. Własny program w Rust z wbudowanym V8**         | V8 (crate `v8`, tego samego używa Deno) | jeden plik wykonywalny, bez Deno; może robić `dev`, `doctor`, `ghpages`, tryb wifi (wzór: `cargo-x-do`) | V8 to duża biblioteka C++: duży plik, trudniejsze budowanie; trzeba utrzymywać wersje dla Windows, macOS i Linux; najwięcej pracy         |

### Bez JIT

| Droga                                           | Kto wykonuje JS                             | ✅ Mocne strony                                                                               | ⚠️ Słabe strony                                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B. Silnik JS wkompilowany w WASM**            | interpreter JS w `.wasm` (np. QuickJS, Boa) | jeden plik `.wasm` działa w każdym środowisku WASM (np. wasmtime); pełna niezależność od Deno | wolniej niż z JIT; większy plik `.wasm`; zgodność ze standardem JS trzeba sprawdzić dla każdego silnika; `fetch`, `URL` i inne Web API trzeba dostarczyć samemu |
| **D2. Własny program w Rust z QuickJS lub Boa** | interpreter JS w programie                  | jeden plik wykonywalny, bez Deno; mniejszy i prostszy do zbudowania niż z V8                  | wolniej niż z JIT; trzeba utrzymywać wersje dla Windows, macOS i Linux                                                                                          |

Drogi się nie wykluczają: ten sam rdzeń w WASM może mieć różnych gospodarzy.

## 5️⃣ `/web`: tsx-web bez Deno

Wpis jest już w `CLAUDE.md` (pula dyskusji).

❓ Całe środowisko pracy w przeglądarce czy podgląd nad lokalnym serwerem? 🔎 JSPI (WASM czeka na `fetch`) działa w Chrome 137+, Firefox 153+ i Safari 27.

## 6️⃣ Folder `prompt/`

💭 Całe repozytorium w najwyżej 9 plikach Markdown, żeby dowolne AI szybko poznało projekt. Gemini przyjmuje 10 plików na prompt; dziesiąte miejsce zostaje na własny plik.

- tworzony komendą, np. `deno task prompt`;
- bez dużych obcych typów z `types/`;
- poza paczką JSR (`publish.exclude`).

❓ Czy wiki wchodzi do tych plików (np. 2 z 9: PL i EN)?

## 7️⃣ Co już mam: `cargo-x-do`

🔎 Mój crate [`cargo-x-do`](https://github.com/j-Cis/cargo-x-do) (Rust) ma rzeczy, które pasują do tego planu:

- **migawka projektu:** cały kod i drzewo w jednym pliku Markdown, filtrowane ustawieniami TOML. To wzór dla `prompt/`.
- **tryby serwera:** `127.0.0.1:8080` i Wi-Fi `0.0.0.0:8080` z wypisaniem adresów IPv4 w sieci. To wzór dla „offline” i „wifi”.
- **budowanie WASM:** cel `wasm32-unknown-unknown` i sprawdzanie WASM.
- **zrzuty dla AI:** pełne wyjście poleceń do plików w `./dump/ai_logs/`.

## 📚 Źródła

- Deno Deploy, cennik i zapowiedź wyłączenia: https://deno.com/pricing
- TypeScript 7.1: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/
- TypeScript 7.1 RC: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/
- Preact, wydania (11.3.0: 5 grudnia 2026, 5:49 GMT): https://github.com/preactjs/preact/releases
- Wasm 3.0: https://webassembly.org/news/2025-09-17-wasm-3.0/
- JSPI w przeglądarkach: https://caniuse.com/mdn-webassembly_jspi
- `cargo-x-do`: https://docs.rs/crate/cargo-x-do/latest

## ⚠️ Niesprawdzone

Twierdzenia z rozmów z Gemini, których nie potwierdziliśmy w źródłach:

- rozmiary plików `.wasm` (Rust, Go, TypeScript 7.1, QuickJS, Boa, StarlingMonkey);
- szybkość `oxc`.
