// @project-metadata
// Path: core/page/styles.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * CSS strony złożony z plików-rodzeństwa, w warstwach kaskady (od najsłabszej):
 *
 *   shell     core/page/shell.css (w paczce) — baza każdej strony
 *             core/routes/guidebar.css (w paczce) — nawigacja każdej strony
 *   widget    Tec, Tex, Title i widgety z paczki — części, których strona używa (core/page/parts.ts)
 *             X.widget(s).css, X.hydration.css, X.pipe(s).css — komponenty, których strona używa
 *   fragment  X.fragment(s).css                  — fragmenty, których strona używa
 *   layout    web/routes/…/_layout.css           — ramy gałęzi, od zewnętrznej do wewnętrznej
 *   route     web/routes/…/index.css             — tylko ta jedna strona
 *   (bez warstwy) web/assets/styles.css         — zawsze wygrywa: ręczne poprawki użytkownika
 *
 * Komponenty i fragmenty mogą leżeć gdziekolwiek w katalogu projektu, poza web/assets/.
 * Silnik rozpoznaje je po końcówce nazwy; ich .tsx musi być w grafie importów strony albo jej ram.
 *
 * Warstwa późniejsza wygrywa z wcześniejszą niezależnie od siły selektorów, więc styl strony
 * zawsze nadpisze styl ramy, rama — fragmentu, fragment — komponentu, a komponent — bazę.
 */

import guidebarCss from "../routes/guidebar.css" with { type: "text" };
import pageCss from "./shell.css" with { type: "text" };
import { getPart, isPart, type PartAddress } from "./parts.ts";
import { projekt, wProjekcie } from "../paths/project.ts";

/** [warstwa, plik]: X.<końcówka>.tsx gdziekolwiek w projekcie → jego X.<końcówka>.css w warstwie. */
const RODZAJE = [
	[ "widget", /\.widgets?\.tsx$/ ],
	[ "widget", /\.hydration\.tsx$/ ],
	[ "widget", /\.pipes?\.tsx$/ ],
	[ "fragment", /\.fragments?\.tsx$/ ],
] as const satisfies readonly (readonly [ warstwa: "widget" | "fragment", plik: RegExp ])[];

/** Ożywiany komponent: jego kod idzie do przeglądarki (core/loader/partial-hydration-modules.ts). */
export const PLIK_OZYWIANY = /\.hydration\.tsx$/;

/** Folder, którego serwer nie przetwarza, tylko podaje pliki takie, jakie są. */
export const ASSETS = "web/assets/";

/** Moduł projektu, który może być komponentem: w katalogu projektu, ale nie w web/assets/. */
const wProjekcieBezAssets = ( url: string ) => url.startsWith( projekt() ) && !url.startsWith( wProjekcie( ASSETS ).href );

/**
 * Beczka: plik `_ANY.ts` z samymi reeksportami (`export * from "./X.widget.tsx";`). Import z beczki
 * dołącza do grafu tylko pliki, które eksportują zaimportowane nazwy — CSS pozostałych nie trafia na stronę.
 */
export const BECZKA = "_ANY.ts";
const jestBeczka = ( url: string ) => url.endsWith( `/${BECZKA}` );

/** Statyczny import lub reeksport: [import|export, "type " (same typy), klauzula, specyfikator]. */
const IMPORT_Z = /\b(import|export)\s+(type\s+)?([^;'"()=]*?)\s*from\s*["']([^"']+)["']/g;
/** Import bez nazw: `import "x"` i `import("x")`. */
const IMPORT_GOLY = /\bimport\s*(?:\(\s*)?["']([^"']+)["']/g;
/** Nazwy eksportowane przez moduł: deklaracje i `export { a, b as c }` (bez `from`). */
const EKSPORT_DEKLARACJA = /\bexport\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|enum|interface|type)\s+([A-Za-z_$][\w$]*)/g;
const EKSPORT_LISTA = /\bexport\s*\{([^}]*)\}\s*(?!\s*from)/g;

/**
 * Wszystkie lokalne moduły (URL-e file:) i części paczki osiągalne importami z `wejscia`
 * (index.tsx strony i jej ramy _layout.tsx), posortowane; beczki rozwiązane po nazwach.
 */
export async function uzyteModuly( wejscia: readonly URL[] ): Promise<string[]> {
	const wynik = new Set<string>();
	for ( const wejscie of wejscia ) for ( const url of await graf( wejscie ) ) wynik.add( url );
	return [ ...wynik ].toSorted();
}

/**
 * Zawartość <style> dla strony. `uzyte`: wynik `uzyteModuly`; `cssRam`: pliki _layout.css jej ram,
 * od zewnętrznej; `cssTrasy`: plik index.css obok index.tsx (dla 404 — brak). Zwraca też części paczki, których strona używa.
 */
export async function cssStrony( uzyte: readonly string[], cssRam: readonly URL[], cssTrasy?: URL ): Promise<readonly [ css: string, dodatki: readonly PartAddress[] ]> {
	const dodatki = uzyte.filter( isPart );
	const moduly = uzyte.filter( ( url ) => !isPart( url ) && wProjekcieBezAssets( url ) );
	/** CSS-rodzeństwo modułów strony, które należą do warstwy `w`. */
	const rodzenstwo = ( w: "widget" | "fragment" ) =>
		Promise.all(
			moduly
				.filter( ( url ) => RODZAJE.some( ( [ warstwa, plik ] ) => warstwa === w && plik.test( url ) ) )
				.map( ( url ) => czytaj( new URL( url.replace( /\.tsx$/, ".css" ) ) ) ),
		);
	const czesci = [
		cssPowloki(),
		warstwa( "widget", [ ...new Set( dodatki.flatMap( ( d ) => getPart( d )[0] ) ), ...await rodzenstwo( "widget" ) ] ),
		warstwa( "fragment", await rodzenstwo( "fragment" ) ),
		warstwa( "layout", await Promise.all( cssRam.map( czytaj ) ) ),
		warstwa( "route", [ cssTrasy ? await czytaj( cssTrasy ) : null ] ),
	];
	return [ czesci.filter( ( c ) => c !== "" ).join( "\n" ), dodatki ];
}

/** Kolejność warstw i baza każdej strony; cały CSS strony 404. */
export const cssPowloki = (): string => `@layer shell, widget, fragment, layout, route;\n${warstwa( "shell", [ pageCss, guidebarCss ] )}`;

/** CSS komponentów, fragmentów i ram bez rodzeństwa .tsx — ostrzeżenie przy starcie serwera. */
export async function osieroconeCss(): Promise<string[]> {
	return await osieroconeW( new URL( projekt() ) );
}

/** CSS, który ma sens tylko obok pliku .tsx o tej samej nazwie. */
const CSS_KOMPONENTU = /(?:\.(?:widgets?|hydration|pipes?|fragments?)|^_layout)\.css$/;

/** Pomijamy foldery ukryte i zaczynające się od „_” (np. __to_delete/), dist/ i web/assets/. */
async function osieroconeW( katalog: URL ): Promise<string[]> {
	const wynik: string[] = [];
	for await ( const wpis of Deno.readDir( katalog ) ) {
		if ( wpis.isDirectory ) {
			const url = new URL( `${encodeURIComponent( wpis.name )}/`, katalog );
			if ( /^[._]/.test( wpis.name ) || url.href === wProjekcie( "dist/" ).href || url.href === wProjekcie( ASSETS ).href ) continue;
			wynik.push( ...await osieroconeW( url ) );
		} else if ( CSS_KOMPONENTU.test( wpis.name ) ) {
			const url = new URL( encodeURIComponent( wpis.name ), katalog );
			if ( !( await istnieje( new URL( url.href.replace( /\.css$/, ".tsx" ) ) ) ) ) wynik.push( sciezka( url.href ) );
		}
	}
	return wynik;
}

// ——— pomocnicze ———

/** Moduły osiągalne importami z jednego pliku. */
async function graf( wejscie: URL ): Promise<Set<string>> {
	const odwiedzone = new Set<string>();
	const kolejka = [ wejscie.href ];
	for ( let url = kolejka.pop(); url !== undefined; url = kolejka.pop() ) {
		if ( odwiedzone.has( url ) ) continue;
		if ( isPart( url ) ) {
			odwiedzone.add( url );
			continue;
		}
		const kod = await czytaj( new URL( url ) );
		if ( kod === null ) continue; // import znaleziony wyrażeniem w tekście — pomijamy
		odwiedzone.add( url );
		for ( const dep of await zaleznosci( kod, url ) ) if ( !odwiedzone.has( dep ) ) kolejka.push( dep );
	}
	return odwiedzone;
}

/** Lokalne moduły, których kod `kod` (z pliku `url`) faktycznie używa; import przez beczkę → pliki z tymi nazwami. */
async function zaleznosci( kod: string, url: string ): Promise<string[]> {
	const wynik: string[] = [];
	for ( const [ , , tylkoTypy, klauzula = "", spec = "" ] of kod.matchAll( IMPORT_Z ) ) {
		if ( tylkoTypy ) continue; // `import type` / `export type … from` nie wpływa na wygląd
		const dep = lokalny( spec, url );
		if ( dep === null ) continue;
		if ( !jestBeczka( dep ) ) wynik.push( dep );
		else wynik.push( ...await zBeczki( dep, nazwyKlauzuli( klauzula ) ) );
	}
	for ( const [ , spec = "" ] of kod.matchAll( IMPORT_GOLY ) ) {
		const dep = lokalny( spec, url );
		if ( dep !== null ) wynik.push( ...( jestBeczka( dep ) ? await zBeczki( dep, [ "*" ] ) : [ dep ] ) );
	}
	return wynik;
}

/** Nazwy z klauzuli importu/reeksportu: `{ a, b as c, type d }` → [a, b]; `* as x`, `*` → ["*"]; `x` → ["default"]. */
function nazwyKlauzuli( klauzula: string ): string[] {
	const nazwy: string[] = [];
	const klamra = klauzula.match( /\{([^}]*)\}/ );
	if ( klamra ) {
		for ( const czesc of ( klamra[1] ?? "" ).split( "," ) ) {
			const [ nazwa = "" ] = czesc.trim().split( /\s+as\s+/ );
			if ( nazwa !== "" && !nazwa.startsWith( "type " ) ) nazwy.push( nazwa );
		}
	}
	const reszta = klauzula.replace( /\{[^}]*\}/, "" ).replace( /,/g, " " ).trim();
	if ( reszta.includes( "*" ) ) nazwy.push( "*" );
	else if ( reszta !== "" ) nazwy.push( "default" );
	return nazwy;
}

/** Pliki z beczki, które eksportują podane nazwy ("*" → wszystkie). */
async function zBeczki( beczka: string, nazwy: readonly string[] ): Promise<string[]> {
	const mapa = await mapaBeczki( beczka );
	if ( nazwy.includes( "*" ) ) return [ ...new Set( mapa.values() ) ];
	const wynik: string[] = [];
	for ( const nazwa of nazwy ) {
		const plik = mapa.get( nazwa );
		if ( plik !== undefined ) wynik.push( plik );
		// z części paczki znamy tylko wartości, więc nieznana nazwa może być jego typem (typ nie wpływa na wygląd)
		else if ( ![ ...mapa.values() ].some( isPart ) ) console.warn( `${sciezka( beczka )}: żaden plik nie eksportuje „${nazwa}”` );
	}
	return wynik;
}

/** nazwa → plik, który ją eksportuje; z reeksportów beczki (także beczek zagnieżdżonych). */
const mapyBeczek = new Map<string, Promise<Map<string, string>>>();
function mapaBeczki( beczka: string ): Promise<Map<string, string>> {
	let mapa = mapyBeczek.get( beczka );
	if ( mapa === undefined ) mapyBeczek.set( beczka, mapa = zbudujMape( beczka ) );
	return mapa;
}
async function zbudujMape( beczka: string ): Promise<Map<string, string>> {
	const mapa = new Map<string, string>();
	for ( const [ , ktore, tylkoTypy, klauzula = "", spec = "" ] of ( await czytaj( new URL( beczka ) ) ?? "" ).matchAll( IMPORT_Z ) ) {
		if ( ktore !== "export" || tylkoTypy ) continue;
		const plik = lokalny( spec, beczka );
		if ( plik === null ) continue;
		const nazwy = nazwyKlauzuli( klauzula );
		const eksporty = jestBeczka( plik ) ? await mapaBeczki( plik ) : new Map( ( await nazwyEksportu( plik ) ).map( ( n ) => [ n, plik ] as const ) );
		for ( const [ nazwa, zrodlo ] of eksporty ) if ( nazwy.includes( "*" ) || nazwy.includes( nazwa ) ) mapa.set( nazwa, zrodlo );
	}
	return mapa;
}

/** Nazwy eksportowane przez zwykły moduł (deklaracje i `export { … }`); `export *` nie przenosi `default`. */
async function nazwyEksportu( plik: string ): Promise<string[]> {
	if ( isPart( plik ) ) return Object.keys( await getPart( plik )[1]() );
	const kod = await czytaj( new URL( plik ) ) ?? "";
	const nazwy = [ ...kod.matchAll( EKSPORT_DEKLARACJA ) ].map( ( [ , n = "" ] ) => n );
	for ( const [ , lista = "" ] of kod.matchAll( EKSPORT_LISTA ) ) {
		for ( const czesc of lista.split( "," ) ) {
			const [ , jako = czesc.trim() ] = czesc.trim().split( /\s+as\s+/ );
			if ( jako !== "" && !jako.startsWith( "type " ) ) nazwy.push( jako.trim() );
		}
	}
	return nazwy;
}

/** Ścieżka względem projektu, do komunikatów. */
const sciezka = ( url: string ) => url.startsWith( projekt() ) ? decodeURIComponent( url.slice( projekt().length ) ) : url;

/** URL lokalnego modułu .ts/.tsx, część paczki (np. "@cis/tsx-web/widget/table") albo null (import map, https, jsr, json…). */
function lokalny( spec: string, odKogo: string ): string | null {
	if ( isPart( spec ) ) return spec;
	const url = spec.startsWith( "@/" ) ? wProjekcie( spec.slice( 2 ) ) : spec.startsWith( "./" ) || spec.startsWith( "../" ) ? new URL( spec, odKogo ) : null;
	return url !== null && /\.tsx?$/.test( url.pathname ) ? url.href : null;
}

/** Treść pliku albo null, gdy go nie ma (CSS jest opcjonalny). */
async function czytaj( url: URL ): Promise<string | null> {
	try {
		return await Deno.readTextFile( url );
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) return null;
		throw blad;
	}
}

async function istnieje( url: URL ): Promise<boolean> {
	return ( await czytaj( url ) ) !== null;
}

/** @layer nazwa { … } z niepustych części; "" gdy nic nie ma. */
function warstwa( nazwa: string, czesci: readonly (string | null)[] ): string {
	const tresc = czesci.filter( ( c ): c is string => c !== null && c.trim() !== "" ).join( "\n" );
	return tresc === "" ? "" : `@layer ${nazwa} {\n${tresc}\n}`;
}
