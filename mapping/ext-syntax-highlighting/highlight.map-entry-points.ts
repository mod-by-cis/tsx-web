// @project-metadata
// Path: mapping/ext-syntax-highlighting/highlight.map-entry-points.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/*
 * highlight.js: kolorowanie kodu (Tec).
 * Spis z pola `exports` w package.json: highlight.js 11.13.0 (w repozytorium to pole tworzy skrypt tools/build_node.js).
 * W przeglądarce silnik dodaje "highlight.js/" sam, gdy ożywiany komponent używa Tec.
 */

import { library } from "../library.ts";

export const HIGHLIGHT_JS = library( [
	[
		[ "highlight.js", "11.13.0" ],
	],
	[
		[ "highlight.js/", "https://esm.sh/highlight.js@11.13.0/", false ],
	],
	[
		[ "highlight.js/lib/common", "rdzeń z najczęstszymi językami; projekt podaje go silnikowi w start.ts", "engine" ],
		[ "highlight.js/lib/core", "sam rdzeń, bez języków: każdy dodaje się przez registerLanguage", "available" ],
		[ "highlight.js/lib/languages/<język>", "jeden język, np. highlight.js/lib/languages/rust; 194 do wyboru", "available" ],
		[ "highlight.js/styles/<motyw>.css", "kolory kodu, np. highlight.js/styles/github.css; Tec ma własne", "available" ],
	],
] );
