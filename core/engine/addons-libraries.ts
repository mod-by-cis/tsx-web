// @project-metadata
// Path: core/engine/addons-libraries.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Biblioteki dodatków podane przez projekt: highlight.js dla Tec i KaTeX dla Tex.
 * Powód ten sam co w core/engine/preact-bridge.ts: paczka nie może ich sama pobrać z https://esm.sh.
 */

/** To, czego Tec potrzebuje z "highlight.js/lib/common". */
export interface PodanyHljs {
	highlight( kod: string, opcje: { language: string; ignoreIllegals?: boolean } ): { value: string };
}

/** To, czego Tex potrzebuje z "katex". */
export interface PodanyKatex {
	renderToString( wzor: string, opcje?: { displayMode?: boolean; throwOnError?: boolean } ): string;
}

let hljs: PodanyHljs | undefined;
let katex: PodanyKatex | undefined;

export function podajHljs( biblioteka: PodanyHljs | undefined ): void {
	hljs = biblioteka;
}

export function podajKatex( biblioteka: PodanyKatex | undefined ): void {
	katex = biblioteka;
}

export function podanyHljs(): PodanyHljs {
	if ( hljs === undefined ) throw new Error( `Tec z kolorami potrzebuje highlight.js — w pliku startowym: import hljs from "highlight.js/lib/common" i start( …, { …, hljs } )` );
	return hljs;
}

export function podanyKatex(): PodanyKatex {
	if ( katex === undefined ) throw new Error( `Tex potrzebuje KaTeX — w pliku startowym: import katex from "katex" i start( …, { …, katex } )` );
	return katex;
}
