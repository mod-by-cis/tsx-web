// mapping/ext-syntax-highlighting/highlight.map-entry-points.ts
/*
PRZEGLĄD DRZEWA PLIKÓW I DEKLARACJI TYPÓW (UNPKG):
- highlight.js@11.13.0 -> https://unpkg.com/highlight.js@11.13.0/

ZAMIENIONA MAPA (IMPORT MAP):
{
  "highlight.js/": "https://esm.sh/highlight.js@11.13.0/"
}

SKŁAD ENTRY POINTS:
- highlight.js/lib/core               -> lekki rdzeń bez wbudowanych języków (wymaga ręcznej rejestracji przez hljs.registerLanguage)
- highlight.js/lib/common             -> rdzeń z zestawem najpopularniejszych języków (~35 języków: JS, TS, HTML, CSS, JSON, Python, Bash itp.)
- highlight.js/lib/languages/<lang>   -> pojedyncze gramatyki języków do selektywnego importu (ponad 190 plików w lib/languages/)
- highlight.js/styles/<theme>.css     -> motywy kolorystyczne CSS (zasoby statyczne, nie są modułami JS/TS)
*/

// highlight.js/ (główne punkty wejścia)
export * as hljsCore from "https://esm.sh/highlight.js@11.13.0/lib/core";
export * as hljsCommon from "https://esm.sh/highlight.js@11.13.0/lib/common";

// Przykładowe pojedyncze języki z highlight.js/lib/languages/ (dodawaj wg potrzeb):
// export { default as hljsLangTypescript } from "https://esm.sh/highlight.js@11.13.0/lib/languages/typescript";
// export { default as hljsLangJavascript } from "https://esm.sh/highlight.js@11.13.0/lib/languages/javascript";
// export { default as hljsLangJson } from "https://esm.sh/highlight.js@11.13.0/lib/languages/json";
// export { default as hljsLangBash } from "https://esm.sh/highlight.js@11.13.0/lib/languages/bash";
