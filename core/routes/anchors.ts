/**
 * @project-metadata
 * @path ./core/routes/anchors.ts
 * @module core/routes/anchors
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Kotwice (#id) nagłówków jednej strony: unikalne id.
 */

import { lazyContext } from "../preact/bridge.ts";
import type { ComponentChildren, Context } from "../preact/types.ts";

/**
 * Kotwice (#id) nagłówków jednej strony — narzędzie frameworka dla strony.
 * core/page/shell.tsx podaje świeży zbiór na każde renderowanie; element (np. Title) rezerwuje
 * w nim swoje id, a powtórzone dostaje sufiks -1, -2 … (jak w markdown).
 * Bez dostawcy (null) id nie są pilnowane pod kątem powtórzeń.
 */
export const Anchors: () => Context<Set<string> | null> = lazyContext<Set<string> | null>( null );

/**
 * Tekst → id kotwicy: małe litery; zostają litery (także polskie), cyfry, „.”, „_”, „-”;
 * odstępy → „-”, pozostała interpunkcja znika.
 *   "1.0:: LEKTURA O \"dot-gener\"" → "1.0-lektura-o-dot-gener"
 */
export function slug( text: string ): string {
	const s = text
		.normalize( "NFC" )
		.toLowerCase()
		.replace( /[^\p{L}\p{N}\s._-]/gu, "" )
		.trim()
		.replace( /\s+/g, "-" )
		.replace( /-{2,}/g, "-" )
		.replace( /^-+|-+$/g, "" );
	return s === "" ? "sekcja" : s;
}

/** Pierwsze wolne id: "x", potem "x-1", "x-2" …; rezerwuje je w zbiorze. */
export function uniqueId( used: Set<string> | null, id: string ): string {
	if ( used === null ) return id;
	let result = id;
	for ( let n = 1; used.has( result ); n++ ) result = `${id}-${n}`;
	used.add( result );
	return result;
}

/** Sam tekst z dzieci JSX, rekurencyjnie: <>LEKTURA <em>x</em></> → "LEKTURA x". */
export function textOf( children: ComponentChildren ): string {
	if ( children == null || typeof children === "boolean" ) return "";
	if ( typeof children === "string" || typeof children === "number" || typeof children === "bigint" ) return String( children );
	if ( Array.isArray( children ) ) return children.map( textOf ).join( "" );
	if ( typeof children === "object" && "props" in children ) {
		return textOf( ( children.props as { children?: ComponentChildren } ).children );
	}
	return "";
}
