// @project-metadata
// Path: core/routes/guidebar.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Nawigacja (guidebar): miejsce strony w pasku nawigacji, sprawdzane przez kompilator.
 *
 * Strona eksportuje `guide`; silnik buduje z tych eksportów nawigację każdej strony.
 *
 * ```tsx
 * import { RoutesGuide } from "@cis/tsx-web/routes/guidebar";
 *
 * export const guide = RoutesGuide( { pos: "A1", name: "Wzory", tag: "1.1" } );
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nawigacja-RoutesGuide | Nawigacja RoutesGuide} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Navigation-RoutesGuide | Navigation RoutesGuide} (EN)
 *
 * @module
 */
import { Fragment, h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";

/**
 * Nawigacja (guidebar) każdej strony, budowana automatycznie z eksportów `guide` w plikach web/routes/…/index.tsx.
 *
 *   export const guide = RoutesGuide( { pos: "B1", name: "O LOCI", tag: "1.5" } );
 *
 *   pos  — miejsce w nawigacji (wymagane). Człony to ciągi znaków jednego rodzaju: wielkie litery,
 *          potem na zmianę cyfry i małe litery: "A1a2a3" → A › 1 › a › 2 › a › 3, "A12" → A › 12.
 *          Wspólny początek grupuje: "B1" i "B2" leżą w grupie "B".
 *   name — wyświetlana nazwa; bez niej adres strony.
 *   tag  — numer rozdziału przed nazwą: "1.5:. O LOCI".
 *
 * Strona bez `guide` działa, ale w nawigacji jej nie ma. Grupa bez własnej strony (są "B1", nie ma "B")
 * nie ma linku; jej napis to pozycja. Każdy poziom to osobna belka pod spodem; serwer otwiera
 * gałąź bieżącej strony, a mały skrypt przełącza belki po kliknięciu grupy bez linku.
 */

// ——— typy: pozycja i numer sprawdzane przez kompilator ———

/** Wielka litera A–Z. */
export type Upper =
	| "A"
	| "B"
	| "C"
	| "D"
	| "E"
	| "F"
	| "G"
	| "H"
	| "I"
	| "J"
	| "K"
	| "L"
	| "M"
	| "N"
	| "O"
	| "P"
	| "Q"
	| "R"
	| "S"
	| "T"
	| "U"
	| "V"
	| "W"
	| "X"
	| "Y"
	| "Z";
/** Mała litera a–z. */
export type Lower = Lowercase<Upper>;
/** Cyfra 0–9. */
export type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

/** Reszta pozycji po pierwszej wielkiej literze; `T` — rodzaj bieżącego ciągu: W (wielkie), C (cyfry), M (małe). */
export type PositionRest<S extends string, T extends "W" | "C" | "M"> = S extends "" ? true
	: S extends `${infer Z}${infer R}` ? Z extends Upper ? T extends "W" ? PositionRest<R, "W"> : false
		: Z extends Digit ? PositionRest<R, "C">
		: Z extends Lower ? T extends "W" ? false : PositionRest<R, "M">
		: false
	: false;

/** `S`, jeśli to poprawna pozycja; inaczej opis błędu, który kompilator pokaże przy `pos`. */
export type Position<S extends string> = S extends `${Upper}${infer R}` ? PositionRest<R, "W"> extends true ? S : PositionError : PositionError;
/** Komunikat błędu `pos`, który kompilator pokazuje zamiast typu. */
export type PositionError = "❌ pos: wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3";

/** Reszta numeru; `T` — K (po kropce albo na początku: musi być cyfra), D (po cyfrze). */
export type TagNumberRest<S extends string, T extends "K" | "D"> = S extends "" ? T extends "D" ? true : false
	: S extends `${infer Z}${infer R}` ? Z extends Digit ? TagNumberRest<R, "D"> : Z extends "." ? T extends "D" ? TagNumberRest<R, "K"> : false : false
	: false;

/** `S`, jeśli to poprawny numer rozdziału (cyfry rozdzielone kropkami); inaczej opis błędu. */
export type TagNumber<S extends string> = TagNumberRest<S, "K"> extends true ? S : "❌ tag: cyfry rozdzielone kropkami, np. 1, 1.5, 2.0.1";

/** Miejsce strony w nawigacji (to, co eksportuje index.tsx jako `guide`). */
export interface RoutesGuide {
	/** miejsce w nawigacji: wielkie litery, potem na zmianę cyfry i małe litery, np. "A", "B1", "A1a2" */
	readonly pos: string;
	/** napis w nawigacji; domyślnie adres strony */
	readonly name?: string;
	/** numer rozdziału przed napisem, np. "1.5" */
	readonly tag?: string;
}

/**
 * Miejsce strony w nawigacji, ze sprawdzeniem `pos` i `tag` przez kompilator:
 *   export const guide = RoutesGuide( { pos: "A", name: "Wzory", tag: "1.0" } );
 */
export function RoutesGuide<const P extends string, const T extends string = never>( guide: { pos: Position<P>; name?: string; tag?: TagNumber<T> } ): RoutesGuide {
	return guide;
}

// ——— drzewo nawigacji (raz, przy starcie serwera) ———

/** Węzeł nawigacji: pozycja, strona [adres, napis] (grupa bez strony jej nie ma) i dzieci w kolejności pozycji. */
export interface GuideNode {
	/** pozycja węzła, np. "A1" */
	readonly pos: string;
	/** strona na tej pozycji: [adres, napis]; grupa bez własnej strony jej nie ma */
	page?: readonly [ address: string, label: string ];
	/** węzły o jeden poziom głębiej */
	readonly children: GuideNode[];
}

/** Nawigacja całego serwisu: korzeń, węzeł każdej strony z `guide` i adresy wszystkich stron (do rozpoznania 404). */
export interface SiteGuide {
	/** korzeń drzewa (pozycja "") */
	readonly root: GuideNode;
	/** węzeł strony według jej adresu */
	readonly byAddress: ReadonlyMap<string, GuideNode>;
	/** adresy wszystkich stron, także tych bez `guide` */
	readonly pages: ReadonlySet<string>;
}

const POSITION_PATTERN = /^[A-Z]+(?:[0-9]+[a-z]+)*[0-9]*$/;
const TAG_PATTERN = /^[0-9]+(?:\.[0-9]+)*$/;
const SEGMENT = /[A-Z]+|[0-9]+|[a-z]+/g;

/** Człony pozycji: "A12b" → ["A", "12", "b"]. */
const segments = ( pos: string ): string[] => pos.match( SEGMENT ) ?? [];

/** Kolejność rodzeństwa: cyfry liczbowo (2 przed 10), litery alfabetycznie. */
function compare( a: GuideNode, b: GuideNode ): number {
	const [ x = "", y = "" ] = [ segments( a.pos ).at( -1 ), segments( b.pos ).at( -1 ) ];
	return /^[0-9]/.test( x ) && /^[0-9]/.test( y ) ? Number( x ) - Number( y ) : x < y ? -1 : x > y ? 1 : 0;
}

/**
 * Drzewo nawigacji z wpisów [adres, guide, plik] stron. Błędy zatrzymują serwer przy starcie:
 * zła pozycja albo numer (gdy ktoś ominął `RoutesGuide`) i dwie strony na tej samej pozycji.
 * Z `warn` (w dev, gdy `warn-only` ma "guide") błąd nie zatrzymuje startu: trafia do `warn`, a strony nie ma w nawigacji.
 */
export function buildSiteGuide(
	entries: readonly (readonly [ address: string, guide: RoutesGuide, file: string ])[],
	allAddresses: readonly string[],
	warn?: ( message: string ) => void,
): SiteGuide {
	const root: GuideNode = { pos: "", children: [] };
	const nodes = new Map<string, GuideNode>( [ [ "", root ] ] );
	const files = new Map<string, string>();
	const byAddress = new Map<string, GuideNode>();
	/** Węzeł pozycji; brakujące grupy po drodze powstają same. */
	const nodeAt = ( pos: string ): GuideNode => {
		const existingNode = nodes.get( pos );
		if ( existingNode ) return existingNode;
		const c = segments( pos );
		const created: GuideNode = { pos, children: [] };
		nodeAt( c.slice( 0, -1 ).join( "" ) ).children.push( created );
		nodes.set( pos, created );
		return created;
	};
	for ( const [ address, { pos, name, tag }, file ] of entries ) {
		const previous = files.get( pos );
		const problem = !POSITION_PATTERN.test( pos )
			? `${file}: guide.pos "${pos}" — wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3`
			: tag !== undefined && !TAG_PATTERN.test( tag )
			? `${file}: guide.tag "${tag}" — cyfry rozdzielone kropkami, np. 1.5`
			: previous !== undefined
			? `guide.pos "${pos}" jest w dwóch stronach: ${previous} i ${file}`
			: undefined;
		if ( problem !== undefined ) {
			if ( warn === undefined ) throw new Error( problem );
			warn( problem );
			continue;
		}
		files.set( pos, file );
		const w = nodeAt( pos );
		const labelText = name ?? address;
		w.page = [ address, tag === undefined ? labelText : `${tag}:. ${labelText}` ];
		byAddress.set( address, w );
	}
	for ( const w of nodes.values() ) w.children.sort( compare );
	return { root, byAddress, pages: new Set( allAddresses ) };
}

// ——— widok ———

/** Pozycje od korzenia do `pos` włącznie: "A1a" → ["A", "A1", "A1a"]. */
function path( pos: string ): string[] {
	const c = segments( pos );
	return c.map( ( _, i ) => c.slice( 0, i + 1 ).join( "" ) );
}

/** Węzły z dziećmi, w głąb (rodzic przed dziećmi) — w tej kolejności belki stoją jedna pod drugą. */
function withChildren( w: GuideNode, depth: number ): (readonly [ nodeAt: GuideNode, depth: number ])[] {
	return w.children.length === 0 ? [] : [ [ w, depth ], ...w.children.flatMap( ( d ) => withChildren( d, depth + 1 ) ) ];
}

/** Dane paska nawigacji. */
export interface GuidebarShellProps {
	/** nawigacja całego serwisu */
	guide: SiteGuide;
	/** adres bieżącego żądania: strona otwiera swoją gałąź; adres spoza stron (404) zaznacza „?” */
	address: string;
}

/** Nawigacja na górze strony: belka główna i belki otwartej gałęzi pod nią (data-listwa="gora" — patrz core/page/sticky-bars.ts). */
export function GuidebarShell( { guide, address }: GuidebarShellProps ): VNode {
	const currentNode = guide.byAddress.get( address );
	const openPositions = new Set( currentNode ? path( currentNode.pos ) : [] );
	// belka główna jest zawsze (choćby z samym „?”), pod nią belki grup
	const bars = [ [ guide.root, 0 ] as const, ...guide.root.children.flatMap( ( d ) => withChildren( d, 1 ) ) ];
	/** Węzeł jest otwarty, gdy leży na ścieżce i ma pod sobą belkę. */
	const isOpen = ( w: GuideNode ) => openPositions.has( w.pos ) && w.children.length > 0;
	return (
		<>
			<nav class="guidebar" aria-label="Nawigacja po stronach" data-listwa="gora">
				{bars.map( ( [ bar, depth ] ) => (
					<div class="guidebar-belka" data-grupa={bar.pos} style={`--glebokosc: ${depth}`} hidden={depth > 0 && !openPositions.has( bar.pos )}>
						{depth === 0 && (
							<a href="/404" class="guidebar-mapa" title="Mapa stron" aria-current={guide.pages.has( address ) ? undefined : "page"}>
								?
							</a>
						)}
						{bar.children.map( ( w ) =>
							w.page
								? (
									<a href={w.page[0]} data-pos={w.pos} class={isOpen( w ) ? "guidebar-otwarty" : undefined} aria-current={w === currentNode ? "page" : undefined}>
										{w.page[1]}
									</a>
								)
								: (
									<button type="button" data-pos={w.pos} class={isOpen( w ) ? "guidebar-otwarty" : undefined} aria-expanded={isOpen( w ) ? "true" : "false"}>
										{w.pos}
									</button>
								)
						)}
					</div>
				) )}
			</nav>
			<script dangerouslySetInnerHTML={{ __html: TOGGLE_SCRIPT }} />
		</>
	);
}

/**
 * Skrypt dla przeglądarki (bez Preact): klik w grupę bez linku otwiera jej gałąź, a ponowny klik ją zamyka.
 * Grupa, w której leży bieżąca strona, otwiera się aż do niej. Linki przenoszą na swoją stronę, a ta otwiera
 * gałąź już na serwerze. Skrypt stoi tuż za <nav>.
 */
const TOGGLE_SCRIPT =
	`(()=>{const nav=document.currentScript.previousElementSibling;const segments=p=>p.match(/[A-Z]+|[0-9]+|[a-z]+/g)||[];const openPos=p=>{const c=segments(p);const s=new Set(c.map((_,i)=>c.slice(0,i+1).join("")));for(const b of nav.querySelectorAll(".guidebar-belka"))b.hidden=b.dataset.grupa!==""&&!s.has(b.dataset.grupa);for(const e of nav.querySelectorAll("[data-pos]")){const o=s.has(e.dataset.pos)&&nav.querySelector('.guidebar-belka[data-grupa="'+e.dataset.pos+'"]')!==null;e.classList.toggle("guidebar-otwarty",o);if(e.localName==="button")e.setAttribute("aria-expanded",String(o));}};const current=nav.querySelector('[aria-current="page"][data-pos]')?.dataset.pos??"";nav.addEventListener("click",e=>{const b=e.target.closest("button[data-pos]");if(!b)return;const p=b.dataset.pos;const c=segments(current);const inGroup=c.some((_,i)=>c.slice(0,i+1).join("")===p);openPos(b.classList.contains("guidebar-otwarty")?segments(p).slice(0,-1).join(""):inGroup?current:p);});})();`;
