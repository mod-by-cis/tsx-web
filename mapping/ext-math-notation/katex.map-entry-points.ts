// mapping/ext-math-notation/katex.map-entry-points.ts
/*
PRZEGLĄD DRZEWA PLIKÓW I DEKLARACJI TYPÓW (UNPKG):
- katex@0.19.1 -> https://unpkg.com/katex@0.19.1/

ZAMIENIONA MAPA (IMPORT MAP):
{
  "katex": "https://esm.sh/katex@0.19.1",
  "katex/": "https://esm.sh/katex@0.19.1/"
}

SKŁAD ENTRY POINTS:
- katex                             -> rdzeń biblioteki (render, renderToString, ParseError, version) + typy (KatexOptions, TrustContext itp.)
- katex/contrib/auto-render         -> automatyczne wykrywanie i renderowanie wyrażeń matematycznych w drzewie DOM (renderMathInElement)
- katex/contrib/mhchem              -> rozszerzenie dla równań i wzorów chemicznych (\ce, \pu)
- katex/contrib/copy-tex            -> poprawne kopiowanie wzorów jako źródło LaTeX ze schowka
- katex/contrib/mathtex-script-type -> renderowanie tagów <script type="math/tex">
- katex/dist/katex.min.css          -> arkusz stylów CSS (zasób statyczny, nie jest modułem JS/TS)
*/

// katex
export * as katex from "https://esm.sh/katex@0.19.1";

// katex/ (oficjalne rozszerzenia JS/TS w contrib/)
export * as katexAutoRender from "https://esm.sh/katex@0.19.1/contrib/auto-render";
export * as katexMhchem from "https://esm.sh/katex@0.19.1/contrib/mhchem";
export * as katexCopyTex from "https://esm.sh/katex@0.19.1/contrib/copy-tex";
export * as katexMathtexScriptType from "https://esm.sh/katex@0.19.1/contrib/mathtex-script-type";
