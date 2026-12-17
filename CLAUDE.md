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

Struktura jest **wdrożona** w kodzie 17 grudnia 2026. Każdą następną zmianę układu najpierw ustal z autorem i zapisz tutaj, dopiero potem zmieniaj kod.

## Zasady

- Nazwy plików i zmiennych są po angielsku.
- Wszystkie komentarze są po polsku.
- Najpierw wyjaśnij, co i dlaczego chcesz zmienić. Dopiero potem zmieniaj.
- Wpisuj tu tylko to, co ustalił autor. Własnych pomysłów nie dopisuj.
- Gdy nie wiadomo, gdzie coś ma leżeć, zapytaj. Nie zgaduj.

## Struktura

### Foldery główne

| Folder       | Na co                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------- |
| `.githooks/` | skrypty, które Git uruchamia sam; `pre-commit` sprawdza format i błędy przed commitem                       |
| `book/`      | dokumentacja w formie GitHub Wiki; osobne repozytorium Git                                                  |
| `types/`     | tylko pliki `.d.ts`, czyli definicje typów dla edytora                                                      |
| `templates/` | pliki, które `init` kopiuje do nowego projektu                                                              |
| `cli/`       | **ważne:** używanie silnika, interakcje z użytkownikiem, praca nad stroną (dev) itp.; nie działanie silnika |
| `widget/`    | widgety, opcjonalne; coś jak `std` dla tsx-web                                                              |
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
  page/      shell.tsx          szkielet strony HTML
             styles.ts          zbiera CSS strony
             sticky-bars.ts     mierzy przyklejone paski
             class-names.ts     łączy klasy CSS (dawniej cx.ts)
             client-island      oznacza część strony, która ma reagować (nazwa pliku do ustalenia)
             client-hydrate     ożywia tę część w przeglądarce (nazwa pliku do ustalenia)
             parts.ts           części paczki i ich style; widgety zgłasza mod.ts
  pipes/     Tec, Tex           nie są opcjonalne, są zawsze
             libraries.ts       highlight.js i KaTeX podane przez projekt
  config/    project.ts         czyta ConfigTSXWEB.toml
             importmap.ts       adresy bibliotek dla przeglądarki
  paths/     project.ts         gdzie leży projekt
             package.ts         gdzie leży paczka
  loader/    select, typescript, with-node, without-node
             client-modules     przygotowuje kod dla przeglądarki (nazwa pliku do ustalenia)
  preact/    bridge.ts          Preact podany przez projekt
             types.ts           jego typy
```

Foldery dzielimy według tego, **czym się coś zajmuje**, a nie na klienta i serwer. Dlatego wyspy nie mają osobnego folderu.

### `cli/`

```
cli/
  command.ts                    rozpoznaje polecenie
  init/      init, questions, project-files, local-package
  dev/       port.ts            wolny port do testów
             reload.ts          przeładowanie strony
  servers/   commands.ts        list i stop
             register.ts        spis działających serwerów (dawniej processes.ts)
             sign-in.ts         wpisuje serwer do spisu
  outdated.ts                   które biblioteki projektu mają nowszą wersję
  export.ts                     zapis strony do dist/ (ghpages)
  bilingual.ts                  komunikaty EN i PL (dawniej core/common/messages.ts)
```

`core/` nie bierze nic z `cli/` ani z `widget/`. Wszystko łączy `mod.ts`: tu jest `start`. Loader wypisuje swój jeden błąd w obu językach sam.

### `widget/`

Leży w folderze głównym. To coś jak `std`, tylko dla tsx-web; widgetów będzie więcej.

Widgety, czyli komponenty (znaczniki). **Opcjonalne**, bez przymusu. Należą tu także `TitleSection` i `TitleArticle`, które używają `bindtitle`.

Nowy widget trzeba dopisać w `widget/parts.ts` i w `exports` w `deno.json`.

### Adresy importu

| Dawniej                 | Teraz                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `@cis/tsx-web/guidebar` | `@cis/tsx-web/routes/guidebar`                                                                               |
| `@cis/tsx-web/title`    | `@cis/tsx-web/routes/bindtitle` (sam `Title`) i `@cis/tsx-web/widget/title` (`TitleSection`, `TitleArticle`) |
| `@cis/tsx-web/table`    | `@cis/tsx-web/widget/table`                                                                                  |
| `@cis/tsx-web/tec`      | `@cis/tsx-web/pipes/tec`                                                                                     |
| `@cis/tsx-web/tex`      | `@cis/tsx-web/pipes/tex`                                                                                     |
| `@cis/tsx-web/island`   | bez zmian                                                                                                    |

### Biblioteki dla `Tec` i `Tex`

highlight.js i KaTeX na razie podaje projekt: `init` wpisuje je do każdego nowego projektu i już o nie nie pyta.

### `ConfigTSXWEB.toml`

Klucze są po angielsku, komentarze po polsku: `lang` (dawniej `jezyk`), `title` (`tytul`), `browser-imports` (`przegladarka`), `loader`.

## W puli dyskusji

Niezatwierdzone. Nie traktuj tego jak ustaleń.

- czy klucz `browser-imports` ma zostać pod tą nazwą (wybrał ją Claude)
- adres `@cis/tsx-web/island`
- nazwy po angielsku: kierunek ustalony, ale same nazwy autor omówi osobno; nie tłumacz ich z wyprzedzeniem
