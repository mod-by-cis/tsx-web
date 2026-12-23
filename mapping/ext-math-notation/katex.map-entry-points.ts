/**
 * @project-metadata
 * @path ./mapping/ext-math-notation/katex.map-entry-points.ts
 * @module mapping/ext-math-notation/katex.map-entry-points
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Karta spisu: KaTeX (wzory matematyczne), wejścia z pola exports w package.json.
 */

/*
 * KaTeX: wzory matematyczne (Tex).
 * Spis z pola `exports` w package.json: katex 0.19.1. Wpis "./*" udostępnia każdy plik paczki, m.in. dist/katex.min.css.
 */

import { library } from "../library.ts";

export const KATEX = library( [
	[
		[ "katex", "0.19.1" ],
	],
	[
		[ "katex", "https://esm.sh/katex@0.19.1", false ],
		[ "katex/", "https://esm.sh/katex@0.19.1/", false ],
	],
	[
		[ "katex", "wzór z zapisu TeX: renderToString, render, ParseError, version", "engine" ],
		[ "katex/dist/katex.min.css", "arkusz stylów wzorów; silnik dołącza go do stron, które używają Tex", "engine" ],
		[ "katex/contrib/auto-render", "szuka wzorów w tekście strony między ogranicznikami i rysuje je (renderMathInElement)", "available" ],
		[ "katex/contrib/mhchem", "wzory chemiczne: polecenia \\ce i \\pu", "available" ],
		[ "katex/contrib/copy-tex", "kopiowanie wzoru ze strony daje jego zapis TeX", "available" ],
		[ "katex/contrib/mathtex-script-type", 'rysuje zawartość znaczników <script type="math/tex">', "available" ],
		[ "katex/contrib/render-a11y-string", "opis wzoru słowami, dla czytników ekranu", "available" ],
	],
] );
