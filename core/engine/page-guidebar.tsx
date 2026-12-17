// @project-metadata
// Path: core/engine/page-guidebar.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { Fragment, h } from "./preact-bridge.ts";
import type { VNode } from "./preact-types.ts";

/**
 * Nawigacja (guidebar) każdej strony, budowana automatycznie z eksportów `guide` w plikach site/routes/…/index.tsx.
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

type Wielka =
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
type Mala = Lowercase<Wielka>;
type Cyfra = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

/** Reszta pozycji po pierwszej wielkiej literze; `T` — rodzaj bieżącego ciągu: W (wielkie), C (cyfry), M (małe). */
type ResztaPozycji<S extends string, T extends "W" | "C" | "M"> = S extends "" ? true
	: S extends `${infer Z}${infer R}` ? Z extends Wielka ? T extends "W" ? ResztaPozycji<R, "W"> : false
		: Z extends Cyfra ? ResztaPozycji<R, "C">
		: Z extends Mala ? T extends "W" ? false : ResztaPozycji<R, "M">
		: false
	: false;

/** `S`, jeśli to poprawna pozycja; inaczej opis błędu, który kompilator pokaże przy `pos`. */
export type Pozycja<S extends string> = S extends `${Wielka}${infer R}` ? ResztaPozycji<R, "W"> extends true ? S : BladPozycji : BladPozycji;
type BladPozycji = "❌ pos: wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3";

/** Reszta numeru; `T` — K (po kropce albo na początku: musi być cyfra), D (po cyfrze). */
type ResztaNumeru<S extends string, T extends "K" | "D"> = S extends "" ? T extends "D" ? true : false
	: S extends `${infer Z}${infer R}` ? Z extends Cyfra ? ResztaNumeru<R, "D"> : Z extends "." ? T extends "D" ? ResztaNumeru<R, "K"> : false : false
	: false;

/** `S`, jeśli to poprawny numer rozdziału (cyfry rozdzielone kropkami); inaczej opis błędu. */
export type Numer<S extends string> = ResztaNumeru<S, "K"> extends true ? S : "❌ tag: cyfry rozdzielone kropkami, np. 1, 1.5, 2.0.1";

/** Miejsce strony w nawigacji (to, co eksportuje index.tsx jako `guide`). */
export interface RoutesGuide {
	readonly pos: string;
	readonly name?: string;
	readonly tag?: string;
}

/**
 * Miejsce strony w nawigacji, ze sprawdzeniem `pos` i `tag` przez kompilator:
 *   export const guide = RoutesGuide( { pos: "A", name: "Wzory", tag: "1.0" } );
 */
export function RoutesGuide<const P extends string, const T extends string = never>( guide: { pos: Pozycja<P>; name?: string; tag?: Numer<T> } ): RoutesGuide {
	return guide;
}

// ——— drzewo nawigacji (raz, przy starcie serwera) ———

/** Węzeł nawigacji: pozycja, strona [adres, napis] (grupa bez strony jej nie ma) i dzieci w kolejności pozycji. */
interface Wezel {
	readonly pos: string;
	strona?: readonly [ adres: string, napis: string ];
	readonly dzieci: Wezel[];
}

/** Nawigacja całego serwisu: korzeń, węzeł każdej strony z `guide` i adresy wszystkich stron (do rozpoznania 404). */
export interface SiteGuide {
	readonly korzen: Wezel;
	readonly poAdresie: ReadonlyMap<string, Wezel>;
	readonly strony: ReadonlySet<string>;
}

const POZYCJA = /^[A-Z]+(?:[0-9]+[a-z]+)*[0-9]*$/;
const NUMER = /^[0-9]+(?:\.[0-9]+)*$/;
const CZLON = /[A-Z]+|[0-9]+|[a-z]+/g;

/** Człony pozycji: "A12b" → ["A", "12", "b"]. */
const czlony = ( pos: string ): string[] => pos.match( CZLON ) ?? [];

/** Kolejność rodzeństwa: cyfry liczbowo (2 przed 10), litery alfabetycznie. */
function porownaj( a: Wezel, b: Wezel ): number {
	const [ x = "", y = "" ] = [ czlony( a.pos ).at( -1 ), czlony( b.pos ).at( -1 ) ];
	return /^[0-9]/.test( x ) && /^[0-9]/.test( y ) ? Number( x ) - Number( y ) : x < y ? -1 : x > y ? 1 : 0;
}

/**
 * Drzewo nawigacji z wpisów [adres, guide, plik] stron. Błędy zatrzymują serwer przy starcie:
 * zła pozycja albo numer (gdy ktoś ominął `RoutesGuide`) i dwie strony na tej samej pozycji.
 */
export function buildSiteGuide(
	wpisy: readonly (readonly [ adres: string, guide: RoutesGuide, plik: string ])[],
	wszystkie: readonly string[],
): SiteGuide {
	const korzen: Wezel = { pos: "", dzieci: [] };
	const wezly = new Map<string, Wezel>( [ [ "", korzen ] ] );
	const pliki = new Map<string, string>();
	const poAdresie = new Map<string, Wezel>();
	/** Węzeł pozycji; brakujące grupy po drodze powstają same. */
	const wezel = ( pos: string ): Wezel => {
		const jest = wezly.get( pos );
		if ( jest ) return jest;
		const c = czlony( pos );
		const nowy: Wezel = { pos, dzieci: [] };
		wezel( c.slice( 0, -1 ).join( "" ) ).dzieci.push( nowy );
		wezly.set( pos, nowy );
		return nowy;
	};
	for ( const [ adres, { pos, name, tag }, plik ] of wpisy ) {
		if ( !POZYCJA.test( pos ) ) throw new Error( `${plik}: guide.pos "${pos}" — wielkie litery, potem na zmianę cyfry i małe litery, np. A, B1, A1a2a3` );
		if ( tag !== undefined && !NUMER.test( tag ) ) throw new Error( `${plik}: guide.tag "${tag}" — cyfry rozdzielone kropkami, np. 1.5` );
		const poprzedni = pliki.get( pos );
		if ( poprzedni !== undefined ) throw new Error( `guide.pos "${pos}" jest w dwóch stronach: ${poprzedni} i ${plik}` );
		pliki.set( pos, plik );
		const w = wezel( pos );
		const nazwa = name ?? adres;
		w.strona = [ adres, tag === undefined ? nazwa : `${tag}:. ${nazwa}` ];
		poAdresie.set( adres, w );
	}
	for ( const w of wezly.values() ) w.dzieci.sort( porownaj );
	return { korzen, poAdresie, strony: new Set( wszystkie ) };
}

// ——— widok ———

/** Pozycje od korzenia do `pos` włącznie: "A1a" → ["A", "A1", "A1a"]. */
function sciezka( pos: string ): string[] {
	const c = czlony( pos );
	return c.map( ( _, i ) => c.slice( 0, i + 1 ).join( "" ) );
}

/** Węzły z dziećmi, w głąb (rodzic przed dziećmi) — w tej kolejności belki stoją jedna pod drugą. */
function zDziecmi( w: Wezel, glebokosc: number ): (readonly [ wezel: Wezel, glebokosc: number ])[] {
	return w.dzieci.length === 0 ? [] : [ [ w, glebokosc ], ...w.dzieci.flatMap( ( d ) => zDziecmi( d, glebokosc + 1 ) ) ];
}

export interface GuidebarShellProps {
	guide: SiteGuide;
	/** adres bieżącego żądania: strona otwiera swoją gałąź; adres spoza stron (404) zaznacza „?” */
	adres: string;
}

/** Nawigacja na górze strony: belka główna i belki otwartej gałęzi pod nią (data-listwa="gora" — patrz core/engine/page-sticky-bars.ts). */
export function GuidebarShell( { guide, adres }: GuidebarShellProps ): VNode {
	const biezacy = guide.poAdresie.get( adres );
	const otwarte = new Set( biezacy ? sciezka( biezacy.pos ) : [] );
	// belka główna jest zawsze (choćby z samym „?”), pod nią belki grup
	const belki = [ [ guide.korzen, 0 ] as const, ...guide.korzen.dzieci.flatMap( ( d ) => zDziecmi( d, 1 ) ) ];
	/** Węzeł jest otwarty, gdy leży na ścieżce i ma pod sobą belkę. */
	const otwarty = ( w: Wezel ) => otwarte.has( w.pos ) && w.dzieci.length > 0;
	return (
		<>
			<nav class="guidebar" aria-label="Nawigacja po stronach" data-listwa="gora">
				{belki.map( ( [ belka, glebokosc ] ) => (
					<div class="guidebar-belka" data-grupa={belka.pos} style={`--glebokosc: ${glebokosc}`} hidden={glebokosc > 0 && !otwarte.has( belka.pos )}>
						{glebokosc === 0 && (
							<a href="/404" class="guidebar-mapa" title="Mapa stron" aria-current={guide.strony.has( adres ) ? undefined : "page"}>
								?
							</a>
						)}
						{belka.dzieci.map( ( w ) =>
							w.strona
								? (
									<a href={w.strona[0]} data-pos={w.pos} class={otwarty( w ) ? "guidebar-otwarty" : undefined} aria-current={w === biezacy ? "page" : undefined}>
										{w.strona[1]}
									</a>
								)
								: (
									<button type="button" data-pos={w.pos} class={otwarty( w ) ? "guidebar-otwarty" : undefined} aria-expanded={otwarty( w ) ? "true" : "false"}>
										{w.pos}
									</button>
								)
						)}
					</div>
				) )}
			</nav>
			<script dangerouslySetInnerHTML={{ __html: PRZELACZ }} />
		</>
	);
}

/**
 * Skrypt dla przeglądarki (bez Preact): klik w grupę bez linku otwiera jej gałąź, a ponowny klik ją zamyka.
 * Grupa, w której leży bieżąca strona, otwiera się aż do niej. Linki przenoszą na swoją stronę, a ta otwiera
 * gałąź już na serwerze. Skrypt stoi tuż za <nav>.
 */
const PRZELACZ =
	`(()=>{const nav=document.currentScript.previousElementSibling;const czlony=p=>p.match(/[A-Z]+|[0-9]+|[a-z]+/g)||[];const otworz=p=>{const c=czlony(p);const s=new Set(c.map((_,i)=>c.slice(0,i+1).join("")));for(const b of nav.querySelectorAll(".guidebar-belka"))b.hidden=b.dataset.grupa!==""&&!s.has(b.dataset.grupa);for(const e of nav.querySelectorAll("[data-pos]")){const o=s.has(e.dataset.pos)&&nav.querySelector('.guidebar-belka[data-grupa="'+e.dataset.pos+'"]')!==null;e.classList.toggle("guidebar-otwarty",o);if(e.localName==="button")e.setAttribute("aria-expanded",String(o));}};const biezaca=nav.querySelector('[aria-current="page"][data-pos]')?.dataset.pos??"";nav.addEventListener("click",e=>{const b=e.target.closest("button[data-pos]");if(!b)return;const p=b.dataset.pos;const c=czlony(biezaca);const wGrupie=c.some((_,i)=>c.slice(0,i+1).join("")===p);otworz(b.classList.contains("guidebar-otwarty")?czlony(p).slice(0,-1).join(""):wGrupie?biezaca:p);});})();`;
