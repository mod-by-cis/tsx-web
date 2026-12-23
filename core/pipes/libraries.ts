/**
 * @project-metadata
 * @path ./core/pipes/libraries.ts
 * @module core/pipes/libraries
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Biblioteki podane przez projekt silnikowi (highlight.js, KaTeX): provide* i provided*.
 */

/**
 * Biblioteki podane przez projekt: highlight.js dla Tec i KaTeX dla Tex.
 * Powód ten sam co w core/preact/bridge.ts: paczka nie może ich sama pobrać z https://esm.sh.
 */

/** To, czego Tec potrzebuje z "highlight.js/lib/common". */
export interface ProvidedHljs {
	/** koloruje kod; `value` to HTML z klasami hljs */
	highlight( code: string, options: { language: string; ignoreIllegals?: boolean } ): { value: string };
}

/** To, czego Tex potrzebuje z "katex". */
export interface ProvidedKatex {
	/** rysuje wzór LaTeX jako HTML */
	renderToString( formula: string, options?: { displayMode?: boolean; throwOnError?: boolean } ): string;
}

let hljs: ProvidedHljs | undefined;
let katex: ProvidedKatex | undefined;

export function provideHljs( library: ProvidedHljs | undefined ): void {
	hljs = library;
}

export function provideKatex( library: ProvidedKatex | undefined ): void {
	katex = library;
}

export function providedHljs(): ProvidedHljs {
	if ( hljs === undefined ) throw new Error( `Tec z kolorami potrzebuje highlight.js — w pliku startowym: import hljs from "highlight.js/lib/common" i start( …, { …, hljs } )` );
	return hljs;
}

export function providedKatex(): ProvidedKatex {
	if ( katex === undefined ) throw new Error( `Tex potrzebuje KaTeX — w pliku startowym: import katex from "katex" i start( …, { …, katex } )` );
	return katex;
}
