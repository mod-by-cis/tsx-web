<!--
  @project-metadata
  Path: CELE.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# Cele tsx-web

## Cel 1 — główny: własny loader w Rust, jako WASM

Nazwa robocza: **tsx-web loader**.

Silnik ma sam ładować pliki z projektu klienckiego i w locie przetwarzać je na to, co przeglądarka już rozumie.

- napisany w Rust, skompilowany do WASM
- bez Node: ani jednego modułu `node:`, bez npm i bez `node_modules`
- bez osobnych programów do zainstalowania

### Droga do celu

Loader wybiera klucz `loader` w `ConfigTSXWEB.toml`.

1. **Teraz, dla uproszczenia:** `"@deno/loader with node:fs"`. Korzysta z modułów `node:` wbudowanych w Deno.
2. **Teraz, jako plomba:** `"loader without node"`. Już bez Node, ale wymaga TypeScriptu 7, np. z rozszerzenia VS Code.
3. **Docelowo:** tsx-web loader w miejsce `tsgo`. Nazwa `"loader without node"` i projekty, które jej używają, zostają bez zmian.

## Cel 2 — niezależność od środowiska

Silnika ma się dać używać dowolnie: w Deno, w Ende albo w jeszcze innym środowisku.

### Stan na dziś

- **Deno:** tu silnik powstaje i jest sprawdzany.
- **Ende:** `"loader without node"` jest pod nie pisany, ale cały silnik nie był w nim jeszcze uruchomiony.
- **Inne środowiska:** jeszcze nie. Silnik czyta pliki, uruchamia programy i pobiera ustawienia przez wbudowane w Deno funkcje `Deno.…`. Pełna lista:
  [ZEWNETRZNE.md](./ZEWNETRZNE.md).
