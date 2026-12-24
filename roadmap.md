<!--
  @project-metadata
  @path ./roadmap.md
  @author Jan Roman Cisowski
  @see https://orcid.org/0009-0009-2907-3792
  @see https://github.com/mod-by-cis/tsx-web
  @description Plan rozwoju tsx-web.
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

## 🧭 Dwa plany

### 🟦 Plan pierwszy: serce (mamy dziś)

✅ Ktoś ma na komputerze Deno i VS Code z rozszerzeniem TypeScript (`tsgo`). W swoim projekcie pisze w TypeScript 7.1, używa Preact 11.3 i innych bibliotek z JSR, esm.sh albo
lokalnych. Uruchamia `@cis/tsx-web` i ma swoje dzieło. Może je wrzucić na GitHub Pages.

✅ Ta koncepcja zostaje. Później: Ende zamiast Deno, inne miejsca niż GitHub Pages, albo tylko lokalnie (to już mamy).

### 🟩 Plan drugi: tsx-web jako PWA

✅ W repozytorium tsx-web robimy stronę na GitHub Pages (`https://mod-by-cis.github.io/tsx-web`), np. jako drugi moduł `web.ts` albo `pwa-web.ts` (❓ nazwa).

- Człowiek wchodzi na stronę i instaluje PWA.
- Ma edytor: pisze kod, klika „START” i strona działa. Bez budowania, bez serwera.
- Eksport i import projektu: z PWA do VS Code i odwrotnie. Zapisuje, zamyka, otwiera inny projekt.
- Nie potrzebuje Deno ani Ende. Wszystko dzieje się w przeglądarce: rdzeń w Rust → WASM.
- Działa bez internetu. Opcja **Vendor**: potrzebne biblioteki pobiera się raz i są **wspólne dla wszystkich projektów** (nie jak w Node, gdzie każdy projekt pobiera to samo
  osobno).
- Pisze w TypeScript 7.1 z Preact 11.3 + Signals, Hydration 2.0, HTML i CSS, tak jak dziś w tsx-web.
- Może dodawać własne mapy importów z esm.sh (może też z JSR).

✅ **Decyzja (19 grudnia 2026): edytor PWA w egui + Rust → WASM.** Autor sprawdził w swoich projektach (ekliptyka, _4gen, egui-knex), że pisanie na telefonie działa, razem z
podpowiedziami klawiatury, i że da się zrobić klawisze Ctrl i Alt, których telefon nie ma.

Jak pracuje pan X:

1. Na dowolnym urządzeniu pisze w edytorze PWA @cis/tsx-web.
2. Klika „START” i ogląda wynik w osobnej karcie.
3. Pakuje projekt do jednego pliku i wysyła go, np. na pendrive albo na dysk w chmurze.
4. Pan W otwiera ten plik u siebie: w tej samej PWA albo w planie 🟦 (VS Code + Deno).

Szczegóły techniczne planu drugiego: sekcja 5.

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

1. ✅ **Domyślny loader.** Gdy w `ConfigTSXWEB.toml` brak pola `loader`, wybierany jest już `"loader without node"` (`DEFAULT_CONFIG` w `core/config/project.ts`), a `init` wpisuje
   go do nowych projektów. `"@deno/loader with node:fs"` zostaje do testów, także jako `loader` w `[dev]`. Z pierwotnego planu zostaje otwarte: `init` i `doctor` nie sprawdzają
   jeszcze, czy jest TypeScript 7, którego `"loader without node"` potrzebuje.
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

✅ **Zasada:** każdą drogę oceniamy najpierw względem celu (brak długu technologicznego, niezależność), dopiero potem względem szybkości. Szybkość to środek, nie cel.

Po co silnik JS poza przeglądarką: wyspy działają w silniku przeglądarki, ale SSR (HTML strony przed wysłaniem) i eksport `ghpages` dzieją się tam, gdzie nie ma przeglądarki: na
komputerze z serwerem albo w GitHub Actions.

❓ Z JIT czy bez JIT: otwarte. JIT zamienia gorący kod JS w kod maszynowy w trakcie pracy, więc przyspiesza długą pracę. Ma też koszty:

- **złożoność i błędy bezpieczeństwa:** w JIT-ach V8, SpiderMonkey i JavaScriptCore regularnie znajduje się podatności;
- **zakazy:** iOS nie pozwala tworzyć kodu w czasie działania poza wbudowanym silnikiem WWW; wiele platform WASM też tego zabrania;
- **rozgrzewka:** JIT potrzebuje czasu na start, dokłada rozmiar i pamięć (z tego powodu Hermes długo nie miał JIT).

📌 Koszt JIT zależy od tego, kto go utrzymuje. JIT przeglądarki (`/web`, droga C) utrzymują jej twórcy, więc nie jest naszym długiem. Dług powstaje, gdy sami wbudowujemy silnik z
JIT (D1).

### Dlaczego nie „Deno przycięty do WASM”

- Deno i Ende są w Rust, ale JS wykonuje w nich V8, napisany w C++. Rust tylko go obsługuje (crate `v8`, czyli rusty_v8).
- Silnik JS zamknięty w WASM nie może tworzyć kodu maszynowego w locie. Działa wtedy jako interpreter, czyli bez JIT.
- Przycięcie Deno do tego, co nam potrzebne, ma sens **poza WASM**: jako własny mały program (droga D1). Deno udostępnia do tego crate `deno_core`.

### Drogi z JIT

| Droga                                                 | Kto wykonuje JS                     | ✅ Mocne strony                                                                                                                                                                      | ⚠️ Słabe strony                                                                                                                                                                                         |
| ----------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Deno lub Ende jako gospodarz, WASM robi resztę** | V8                                  | kod Preacta bez zmian; można zaczynać krok po kroku od dzisiejszego silnika                                                                                                          | nadal potrzebny cały Deno lub Ende; potrzebny pośrednik między WASM a JS                                                                                                                                |
| **C. SSR w przeglądarce (Service Worker)**            | silnik przeglądarki                 | nic do instalowania; pasuje do `/web`                                                                                                                                                | nie ma serwera: działa tylko w otwartej przeglądarce, roboty i `curl` nic nie dostaną bez eksportu statycznego; JSPI dopiero od Safari 27                                                               |
| **D1. ❌ Własny program w Rust na `deno_core`**       | V8 (przez `deno_core` i crate `v8`) | tylko to, co nam potrzebne: bez Node, npm i reszty Deno; jeden plik wykonywalny; może robić `dev`, `doctor`, `ghpages`, tryb wifi (wzór: `cargo-x-do`); V8 uruchomi też nasz `.wasm` | V8 to duża biblioteka C++, choć Deno też go zawiera, więc to nie jest koszt ponad dziś; trzeba utrzymywać wersje dla Windows, macOS i Linux; `fetch`, pliki i inne API trzeba dopisać samemu jako „ops” |

❌ **D1 jest sprzeczne z celem.** Wnosi z powrotem V8, czyli to samo serce, które mają Node i Deno, od których odchodzimy, oraz wielką bibliotekę C++ do budowania i utrzymywania.

Ten sam rdzeń w WASM (loader, trasy, CSS) może mieć różnych gospodarzy: A teraz, C dla `/web`.

### Silniki z JIT do wbudowania (❌ sprzeczne z celem)

Zapis tego, co sprawdziliśmy. Każdy z tych silników, wbudowany przez nas, to obcy, złożony kod do utrzymania, czyli dług technologiczny. W `/web` silnikiem jest przeglądarka i
niczego nie wbudowujemy.

- **V8 (Google):** C++. Z Rusta przez gotowe crate'y od zespołu Deno: `v8` i `deno_core`.
- **JavaScriptCore / Nitro (Apple):** C++. Używa go Bun. Powiązania z Rustem: do sprawdzenia.
- **SpiderMonkey (Mozilla):** C++. Kilka poziomów JIT, najwyższy to WarpMonkey. Powiązania z Rustem: do sprawdzenia.
- **Hermes V1 (Meta):** C++. 🔎 Kod kompilowany z góry do kodu bajtowego, do tego opcjonalny, celowo prosty bazowy JIT dla gorących funkcji. W repozytorium jest AsmJit. Robiony pod
  React Native. Domyślny w React Native od wersji 0.84.
- **LibJS (Ladybird):** Rust i C++, pisany od zera. 🔎 Od października 2026 JIT na Linuksie i macOS (x86-64, AArch64); na Windows jeszcze nie. Interpreter napisany we własnym
  języku flap. Własny silnik WASM z interpreterem i JIT. Ladybird ma pierwszą wersję alfa z listopada 2026. Gotowego crate'a dla Rusta: do sprawdzenia.
- **QuickJS-NG + JIT (crate `quickjs-jit`):** C, powiązania w Rust. 🔎 JIT-owa odmiana `rquickjs` od firmy Longbridge: bazowy i optymalizujący JIT z powrotem do interpretera. JIT
  jest eksperymentalny, a wersje paczek muszą się zgadzać co do poprawki.

🔎 Uzupełnienia:

- Nowy silnik WASM Ladybird obsługuje wyjątki i GC (newsletter z 31 października 2026).
- Hermes z Rustem: `rusty_hermes` (powiązania przez C FFI w stylu rusty_v8, tylko Linux i macOS, bez wydań); `jsi-rs` służy do pisania modułów JSI dla React Native w Rust, autor go
  nie utrzymuje (od 2022) i ostrzega, że jest „dość niebezpieczny”.

⚠️ Niesprawdzone (z ChatGPT): szybkość startu QuickJS „poniżej 1 ms”.

### Drogi bez JIT

- **B.** silnik JS wkompilowany w WASM (np. QuickJS, Boa);
- **D2.** własny program w Rust z QuickJS lub Boa.

Zalety: mniejsze, prostsze, działają też tam, gdzie JIT jest zakazany (WASM, iOS). Wada: przy długiej pracy wolniejsze niż JIT. Istnieją też kompilacje z góry: weval dla
SpiderMonkey w WASM daje 3–5× względem zwykłego interpretera; Hermes potrafi kompilować JS z góry do kodu natywnego.

## 5️⃣ `/web`: tsx-web bez Deno

✅ **Cel:** strona leży statycznie (np. GitHub Pages), użytkownik instaluje ją na telefonie jako PWA i używa jak pełnej aplikacji z serwerem. Bez instalowania Deno ani niczego poza
PWA.

Jądro:

- **Service Worker** jako serwer w przeglądarce: przechwytuje adresy stron i odpowiada gotowym HTML (SSR).
- **Rdzeń tsx-web w `.wasm`:** loader (TSX → JS), trasy, zbieranie CSS.
- **JS stron** (Preact, `_state.ts`) wykonuje silnik przeglądarki, z JIT. Własnego silnika JS nie dokładamy.
- **Baza danych:** wybiera twórca projektu, który używa tsx-web. Stos ma mu pozwolić podpiąć dowolną.

Deno zostaje do pracy nad stroną na komputerze.

💭 **Dostęp do plików** (szczegóły i testy przy realizacji):

- **A. Folder z dysku:** PWA czyta i zapisuje prawdziwe pliki projektu, te same co w VS Code.
- **B. Projekt w pamięci PWA (OPFS):** import i eksport jednego pliku `.zip`.
- PWA sama sprawdza, co przeglądarka potrafi, i pokazuje A albo B.

🔎 JSPI (WASM czeka na `fetch`) działa w Chrome 137+, Firefox 153+ i Safari 27.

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

## 8️⃣ Cytaty naukowe (kiedyś)

Cytaty zgodne z metodyką prac naukowych według PN-ISO 690:2012 (starsze PN-ISO 690:2002 i PN-ISO 690-2:1999 są nieaktualne). Każdy cytat ma powołanie z miejscem w źródle (strony);
pełny opis źródła stoi raz, w bibliografii.

- **Źródła opisane raz**, pod kluczem: twórcy (`[ nazwisko, imię ][]`), tytuł, całość („W:”: książka, czasopismo z tomem i numerem), wydanie, miejsce, wydawca, rok, a dla zasobów w
  sieci `[online]`, adres i data dostępu.
- **`Quote`**: cytat blokowy (`<figure>` + `<blockquote>` + `<figcaption>`); atrybuty `src` (klucz źródła, typowany), `locator` (np. `"s. 12–14"`, wymagany), `lang` (język
  oryginału).
- **Odpowiednik `<q>`**: cytat w zdaniu z tym samym powołaniem.
- **System powołań** dla strony: przypisy albo „autor-data” (harwardzki: nazwisko i rok w nawiasie).
- **Bibliografia**: element, który z użytych `src` składa bibliografię załącznikową według normy.
- **`Figure`**: ramka z podpisem na cokolwiek (obraz, wzór, kod, tabela, cytat); atrybuty `caption`, `captionSide`, `id`.
- Do rozważenia: znaki redakcyjne w cytacie (`[…]`, `[podkr. — J.C.]`, `[tłum. — J.C.]`).

## 📚 Źródła

- Deno Deploy, cennik i zapowiedź wyłączenia: https://deno.com/pricing
- TypeScript 7.1: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/
- TypeScript 7.1 RC: https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/
- Preact, wydania (11.3.0: 5 grudnia 2026, 5:49 GMT): https://github.com/preactjs/preact/releases
- Wasm 3.0: https://webassembly.org/news/2025-09-17-wasm-3.0/
- JSPI w przeglądarkach: https://caniuse.com/mdn-webassembly_jspi
- `cargo-x-do`: https://docs.rs/crate/cargo-x-do/latest
- `deno_core`: https://docs.rs/crate/deno_core/latest
- rusty_v8 i `deno_core`: https://deno.com/blog/open-source
- silnik JS w WASM to dziś interpreter: https://cfallin.org/blog/2024/08/27/aot-js/
- LibJS, JIT i flap: https://buttondown.com/ladybird/archive/this-month-in-ladybird-october-2026/
- Hermes V1: https://raw.githubusercontent.com/meta/hermes/static_h/README.md
- React Native 0.84, Hermes V1 domyślnie: https://reactnative.dev/blog/2026/02/11/react-native-0.84
- `quickjs-jit`: https://docs.rs/crate/quickjs-jit/latest
- koszty JIT (podatności, iOS): https://arxiv.org/html/2411.10559v1
- WASM bez tworzenia kodu w locie, weval: https://cfallin.org/blog/2024/08/28/weval/
- Hermes, dlaczego bez JIT: https://engineering.fb.com/2019/07/12/android/hermes/
- Ladybird, październik 2026 (WASM z GC): https://ladybird.org/newsletter/2026-10-31/
- `rusty_hermes`: https://github.com/rust-hermes/rusty_hermes
- `jsi-rs`: https://github.com/laptou/jsi-rs

## ⚠️ Niesprawdzone

Twierdzenia z rozmów z Gemini, których nie potwierdziliśmy w źródłach:

- rozmiary plików `.wasm` (Rust, Go, TypeScript 7.1, QuickJS, Boa, StarlingMonkey);
- szybkość `oxc`.
