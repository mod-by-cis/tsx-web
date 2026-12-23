/**
 * @project-metadata
 * @path ./core/page/parts.ts
 * @module core/page/parts
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Rejestr części paczki (page/*, pipes/*, elementy): CSS, moduł i plik dla przeglądarki.
 */

/**
 * Części paczki, które strona importuje wprost: rozszerzenia składni (pipes), Title, ożywianie, stan, osłona błędów i elementy.
 * CSS części trafia na stronę tylko wtedy, gdy strona jej używa (core/page/styles.ts).
 *
 * Elementów silnik nie zna: są opcjonalne, więc zgłasza je mod.ts (`registerParts`).
 */
import tecCss from "../pipes/Tec.pipe.css" with { type: "text" };
import texCss from "../pipes/Tex.pipe.css" with { type: "text" };

/**
 * Krótkie przedrostki grup części w `imports` projektu: [przedrostek, początek adresu w `exports` paczki].
 * `init` wpisuje je do deno.json(c) projektu jako `"@u/": "jsr:/@cis/tsx-web@^…/elements/universal/"`,
 * więc `@u/section` to ten sam plik co `@cis/tsx-web/elements/universal/section`, a `@p/tec` — co `@cis/tsx-web/pipes/tec`.
 */
export const PART_ALIASES = [
	[ "@u/", "elements/universal/" ], // elementy, które działają wszędzie
	[ "@h/", "elements/hydration/" ], // elementy, które wymagają ożywiania
	[ "@p/", "pipes/" ], // rury (rozszerzenia składni): tec, tex
	[ "@c/", "controls/" ], // kontrole widoku 2D i 3D (same .ts, bez wyglądu)
] as const;

/** Grupa części: [przedrostek, początek adresu w `exports`]. */
export type PartGroup = (typeof PART_ALIASES)[number];

/** Przedrostek grupy części: "@u/", "@h/", "@p/" albo "@c/". */
export type PartAlias = PartGroup[0];

/** Adres importu części, np. "@cis/tsx-web/pipes/tec" albo jej skrót, np. "@p/tec". */
export type PartAddress = `@cis/tsx-web/${string}` | `${PartAlias}${string}`;

/** Oba adresy części: pełny i skrót grupy. */
export function aliased( [ alias, prefix ]: PartGroup, name: string, part: Part ): (readonly [ PartAddress, Part ])[] {
	return [ [ `@cis/tsx-web/${prefix}${name}`, part ], [ `${alias}${name}`, part ] ];
}

const [ , , PIPES ] = PART_ALIASES; // [ "@p/", "pipes/" ]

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
	...aliased( PIPES, "tec", [ [ tecCss ], () => import( "../pipes/Tec.pipe.tsx" ), "core/pipes/Tec.pipe.tsx" ] ),
	...aliased( PIPES, "tex", [ [ texCss ], () => import( "../pipes/Tex.pipe.tsx" ), null ] ),
] );

/** Dodaje części spoza silnika, np. elementy. */
export function registerParts( parts: Iterable<readonly [ PartAddress, Part ]> ): void {
	for ( const [ address, part ] of parts ) PARTS.set( address, part );
}

/** Czy wśród użytych adresów jest ta część, pod pełnym adresem albo pod skrótem. */
export const usesPart = ( used: readonly PartAddress[], address: PartAddress ): boolean => used.some( ( a ) => PARTS.get( a ) === PARTS.get( address ) );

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
