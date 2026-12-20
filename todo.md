<!--
  @project-metadata
  Path: todo.md
  Author: Jan Roman Cisowski
  ORCID: https://orcid.org/0009-0009-2907-3792
  Repository: https://github.com/mod-by-cis/tsx-web
-->

# ✅ Do zrobienia

## 0.1.3

- [ ] **`cx` dla użytkownika.** Dziś `cx` (`core/page/class-names.ts`) używa tylko silnik; nie ma go w `exports`, więc projekt nie może go zaimportować.
  - nowy punkt wejścia w `deno.jsonc`: `"./page/class-names": "./core/page/class-names.ts"`;
  - import w projekcie: `import { cx } from "@cis/tsx-web/page/class-names";`
  - dokumentacja `@module` dla JSR;
  - wiersz w tabeli importów w README i w wiki („Co można importować” / „What you can import”).
