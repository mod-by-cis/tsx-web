Wszystkie **128** pozycji z Twojej listy podzielone na 13 grup: 11 grup aktualnych, osobno **eksperymentalne** (4) i **przestarzałe** (18). Uwaga: w zeskrobanym JSON-ie zabrakło
`<header>` (pewnie filtr selektora na MDN).

### 1. Sekcje i struktura dokumentu — rodzina `Section` (14)

**Tagi:** `<article>`, `<aside>`, `<div>`, `<footer>`, `<h1>–<h6>`, `<hgroup>`, `<main>`, `<nav>`, `<section>`, `<details>`, `<summary>`, `<address>`, `<search>`, `<hr>` _(plus
brakujący na liście `<header>`)_

Obecny `Section` (`elements/Section.elements.tsx`) obsługuje już `<section>`, `<article>`, `<aside>`, `<main>`, `<nav>`, `<div>`, `<header>`, `<h1>–<h6>` oraz
`<details>`/`<summary>`. Co jeszcze naturalnie wchodzi w ten sam element:

- **`<footer>`** — opcjonalna stopka sekcji/artykułu (logiczny odpowiednik `<header>`; nie mylić z `HrefList`, który pełni rolę przypiętej stopki całej strony z
  `data-listwa="dol"`).

- **`<hgroup>`** — idealne, jeśli dodasz do `Section` opcjonalny podtytuł/dopisek obok `title` wewnątrz `<header>`.
- **`<address>`** — dane kontaktowe autora sekcji/artykułu (semantycznie zwykle ląduje w `<footer>` danej sekcji).
- **`<search>`** — pełnoprawny kontener wyszukiwania, można dopisać do `SectionTag` (`as="search"`).
- **`<hr>`** — separator tematyczny między sekcjami (może zostać też jako zwykły `<hr />` poza `Section`).

(Z rzeczy już używanych gdzie indziej: `<nav>` to w silniku dyspozytor `guidebar`, a `<aside>` to szuflady w `Cockpit`.)

### 2. Akapity, cytaty i figury (8)

**Tagi:** `<p>`, `<blockquote>`, `<cite>`, `<q>`, `<figure>`, `<figcaption>`, `<br>`, `<wbr>`

- **Do akumulacji:** `<p>` już jest w `Paragraph.elements.tsx`. Drugi naturalny element to cytat (`<blockquote>`, `<q>`, `<cite>` — np. tryb blokowy/liniowy i opcjonalne źródło), a
  trzeci to ramka z podpisem (`<figure>` + `<figcaption>` — może owijać obraz, tabelę, wzór albo cytat).

- **Zostawić gołe:** `<br>`, `<wbr>`.

### 3. Kod i dane techniczne — rodzina `Tec` / rury (5)

**Tagi:** `<code>`, `<pre>`, `<kbd>`, `<samp>`, `<var>`

- `<pre>` i `<code>` obsługuje już `core/pipes/Tec.pipe.tsx`. Semantycznie pasują tu jeszcze `<kbd>` (skrót klawiszowy), `<samp>` (wyjście programu/terminala) i `<var>` (nazwa
  zmiennej — jeśli nie idzie przez `Tex`). Możliwe do rozszerzenia jako warianty/rury obok `Tec` albo zostawienia jako lekkie tagi inline.

### 4. Listy i słowniki (7)

**Tagi:** `<ul>`, `<ol>`, `<li>`, `<menu>`, `<dl>`, `<dt>`, `<dd>`

- **Do akumulacji:** dwa logiczne wzorce:
- Lista (`<ul>`, `<ol>`, `<li>`, opcjonalnie `<menu>` jako lista akcji) — jeden element przełączający tryb punktowany/numerowany.
- Słownik / klucz–wartość (`<dl>`, `<dt>`, `<dd>`) — świetny kandydat na osobny skumulowany element (definicje, parametry, FAQ).

### 5. Tabele danych (10)

**Tagi:** `<table>`, `<caption>`, `<colgroup>`, `<col>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>`, `<td>`

- **Do akumulacji:** wszystkie 10 tagów należy semantycznie do jednego elementu tabelarycznego dla **danych** (warto trzymać nazwę odrębną od obecnego `Table` w
  `elements/Table.element.tsx`, który jest siatką układu CSS Grid z `Box`/`Row`/`Col`, a nie HTML-owym `<table>`).

### 6. Linki i okna dialogowe (2)

**Tagi:** `<a>`, `<dialog>`

- `<a>` jest podstawą `HrefList` i `guidebar`.

- `<dialog>` to natywny element okna modalnego/niemodalnego (w `Cockpit` modale są dziś robione przez `<div role="dialog" aria-modal="true">`). Dobry kandydat na osobny, lekki
  element `Dialog` / `Modal` albo przejście `Cockpit` na `<dialog>`.

### 7. Semantyka i wyróżnienia w linii (22)

Zwykle nie opłaca się ich akumulować w jeden ciężki element — lepiej używać wprost w JSX:

- **Wyróżnienia i formatowanie:** `<b>`, `<em>`, `<i>`, `<mark>`, `<s>`, `<small>`, `<span>`, `<strong>`, `<u>`
- **Indeksy:** `<sub>`, `<sup>`
- **Znaczenie i zmiany w tekście:** `<abbr>`, `<data>`, `<del>`, `<dfn>`, `<ins>`, `<time>`
- **Kierunek tekstu (bidi):** `<bdi>`, `<bdo>`
- **Adnotacje fonetyczne (ruby):** `<rp>`, `<rt>`, `<ruby>` _(ew. mały helper tylko jeśli kiedyś będziesz używał pisma wschodnioazjatyckiego)_

### 8. Media, grafika i treści osadzane (12)

**Tagi:** `<img>`, `<picture>`, `<source>`, `<map>`, `<area>`, `<audio>`, `<video>`, `<track>`, `<canvas>`, `<iframe>`, `<embed>`, `<object>`

- **Do akumulacji:**
- Obraz responsywny (`<picture>` + `<source>` + `<img>` + opcjonalnie `<map>`/`<area>` i `<figcaption>` z grupy 2).
- Odtwarzacz (`<audio>` / `<video>` + `<source>` + `<track>`).
- Osadzanie zewnętrzne (`<iframe>`, `<object>`, `<embed>`).

- **Zostawić osobno:** `<canvas>` (używany przez JS w `*.hydration.tsx`).

### 9. Formularze i kontrolki (14)

**Tagi:** `<form>`, `<fieldset>`, `<legend>`, `<label>`, `<input>`, `<textarea>`, `<button>`, `<select>`, `<optgroup>`, `<option>`, `<datalist>`, `<output>`, `<meter>`,
`<progress>`

- Przy założeniu GitHub Pages bez serwera mają sens głównie w `*.hydration.tsx` (po stronie przeglądarki) albo przy wysyłce na zewnętrzny adres.
- **Do akumulacji:** pole formularza (`<label>` + `<input>`/`<textarea>`/`<select>` z `<optgroup>`/`<option>`/`<datalist>` + komunikat błędu), grupa (`<fieldset>` + `<legend>`),
  oraz osobno wskaźniki (`<meter>`, `<progress>`, `<output>`).

### 10. Szkielet dokumentu i metadane (8)

**Tagi:** `<html>`, `<head>`, `<body>`, `<base>`, `<link>`, `<meta>`, `<style>`, `<title>`

- Nie do `elements/` — zarządza nimi silnik w `core/page/shell.tsx` (`PageShell`).

### 11. Skrypty, szablony i sloty (4)

**Tagi:** `<script>`, `<noscript>`, `<template>`, `<slot>`

- Techniczne/niskopoziomowe — `<script>` i `<style>` obsługuje silnik, a `<template>`/`<slot>` dotyczą natywnych Web Components (w Preact zwykle zbędne).

### 12. Eksperymentalne (4)

**Tagi:** `<fencedframe>`, `<geolocation>`, `<install>`, `<selectedcontent>`

- Świeże lub niestandardowe propozycje przeglądarek — nie budowałbym na nich uniwersalnych elementów z `elements/`.

### 13. Przestarzałe / wycofane (18)

Nie używać i nie włączać do nowych elementów:

| Tag                                   | Status / dzisiejszy zamiennik                                |
| ------------------------------------- | ------------------------------------------------------------ |
| `<acronym>`                           | `<abbr>`                                                     |
| `<big>`                               | CSS `font-size`                                              |
| `<center>`                            | CSS (`text-align`, flexbox, grid)                            |
| `<dir>`                               | `<ul>`                                                       |
| `<font>`                              | CSS (`color`, `font-*`)                                      |
| `<frame>`, `<frameset>`, `<noframes>` | układ CSS (np. `Cockpit`, `Table`) albo `<iframe>`           |
| `<marquee>`                           | animacje CSS (jeśli w ogóle)                                 |
| `<nobr>`                              | CSS `white-space: nowrap`                                    |
| `<noembed>`                           | treść zastępcza w `<object>`                                 |
| `<param>`                             | atrybuty bezpośrednio na `<object>`                          |
| `<plaintext>`                         | `<pre>` / `<code>` (albo `tecs`)                             |
| `<rb>`, `<rtc>`                       | `<ruby>` + `<rt>`                                            |
| `<strike>`                            | `<del>` (usunięte) albo `<s>` (nieaktualne)                  |
| `<tt>`                                | `<code>`, `<kbd>`, `<samp>` lub CSS `font-family: monospace` |
| `<xmp>`                               | `<pre>` / `<code>` (albo `tecs`)                             |

Którą z grup rozpisujemy jako pierwszą — rozszerzenie `Section` (o `<footer>`, `<hgroup>`, `<address>`, `<search>`), czy projekt nowego skumulowanego elementu (np. dla
cytatów/figur albo list/słowników)?
