// @project-metadata
// Path: core/page/parts.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Części paczki, które strona importuje wprost: rozszerzenia składni (pipes), Title, ożywianie, stan, osłona błędów i elementy.
 * CSS części trafia na stronę tylko wtedy, gdy strona jej używa (core/page/styles.ts).
 *
 * Elementów silnik nie zna: są opcjonalne, więc zgłasza je mod.ts (`registerParts`).
 */
import bindtitleCss from "../routes/bindtitle.css" with { type: "text" };
import tecCss from "../pipes/Tec.pipe.css" with { type: "text" };
import texCss from "../pipes/Tex.pipe.css" with { type: "text" };

/** Adres importu części, np. "@cis/tsx-web/pipes/tec". */
export type PartAddress = `@cis/tsx-web/${string}`;

/**
 * [CSS, moduł, plik]. Moduł jest potrzebny, by poznać nazwy w reeksporcie `_ANY.ts`.
 * Plik (od katalogu paczki) dostaje przeglądarka, gdy części używa ożywiany komponent; null — część działa tylko na serwerze.
 */
export type Part = readonly [ css: readonly string[], module: () => Promise<object>, file: string | null ];

const PARTS = new Map<PartAddress, Part>( [
	[ "@cis/tsx-web/page/hydration", [ [], () => import( "./hydration.ts" ), "core/page/hydration.ts" ] ],
	[ "@cis/tsx-web/page/state", [ [], () => import( "./state.ts" ), "core/page/state.ts" ] ],
	[ "@cis/tsx-web/page/error-boundary", [ [], () => import( "./error-boundary.ts" ), "core/page/error-boundary.ts" ] ],
	[ "@cis/tsx-web/page/class-names", [ [], () => import( "./class-names.ts" ), "core/page/class-names.ts" ] ],
	[ "@cis/tsx-web/routes/bindtitle", [ [ bindtitleCss ], () => import( "../routes/bindtitle.tsx" ), "core/routes/bindtitle.tsx" ] ],
	[ "@cis/tsx-web/pipes/tec", [ [ tecCss ], () => import( "../pipes/Tec.pipe.tsx" ), "core/pipes/Tec.pipe.tsx" ] ],
	[ "@cis/tsx-web/pipes/tex", [ [ texCss ], () => import( "../pipes/Tex.pipe.tsx" ), null ] ],
] );

/** Dodaje części spoza silnika, np. elementy. */
export function registerParts( parts: Iterable<readonly [ PartAddress, Part ]> ): void {
	for ( const [ address, part ] of parts ) PARTS.set( address, part );
}

export const isPart = ( address: string ): address is PartAddress => PARTS.has( address as PartAddress );

export function getPart( address: PartAddress ): Part {
	const part = PARTS.get( address );
	if ( part === undefined ) throw new Error( `${address}: paczka nie ma takiej części` );
	return part;
}

/** Plik części, którego może użyć ożywiany komponent; null — to nie część paczki albo działa tylko na serwerze. */
export const browserFile = ( address: string ): string | null => isPart( address ) ? getPart( address )[2] : null;

/** Wszystkie części dostępne w przeglądarce: [adres importu, plik]. */
export const browserFiles = (): (readonly [ address: PartAddress, file: string ])[] =>
	[ ...PARTS ].flatMap( ( [ address, [ , , file ] ] ) => file === null ? [] : [ [ address, file ] as const ] );
