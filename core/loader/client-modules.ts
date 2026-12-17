// @project-metadata
// Path: core/loader/client-modules.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { type NazwaLoadera, type Transpiluj, wczytajLoader } from "./select.ts";
import { islandFile } from "../page/parts.ts";
import { ADRES_PAKIETU, adresPliku, jestLokalny, PAKIET, START_KLIENTA } from "../paths/package.ts";
import { wProjekcie } from "../paths/project.ts";

const ISLAND_FILE = /\.island\.tsx?$/;
const CLIENT_ENTRY = new URL( "core/page/client-hydrate.ts", PAKIET ).href;
const TEC = new URL( "core/pipes/Tec.render.tsx", PAKIET ).href;

// Importy i reeksporty (`… from "x"`), `import "x"` dla samego skutku i `import("x")` z adresem wpisanym wprost.
// Szukamy ich w gotowym JS, bo jego zapis jest ujednolicony. Adres policzony w kodzie zostaje niezauważony.
const IMPORT = /\bfrom\s*["']([^"']+)["']|\bimport\s*\(?\s*["']([^"']+)["']/g;

/** Moduły dla przeglądarki: kod spod adresu (null — to nie kod przeglądarki) i czy wśród nich jest Tec z paczki. */
export type Klient = readonly [ kod: ( sciezka: string ) => string | null, zTec: boolean ];

/**
 * Wszystko, o co może poprosić przeglądarka: core/page/client-hydrate.ts paczki, każda wyspa projektu (*.island.tsx)
 * i pliki, które importują — także części paczki. Transpilowane raz, przy starcie; `deno task czytaj-pisz`
 * uruchamia serwer ponownie po zmianie. Pliki spoza tego grafu (strony, silnik) nigdy nie są podawane.
 */
export async function przygotujKlienta( konfiguracja: URL, nazwaLoadera: NazwaLoadera ): Promise<Klient> {
	const wyspy = await findIslands( wProjekcie( "site/client/" ) );
	const przygotuj = await wczytajLoader( nazwaLoadera );
	const podawane = await buildClientGraph( await przygotuj( konfiguracja, wyspy ), [ CLIENT_ENTRY, ...wyspy ] );
	console.log( `client modules: ${podawane.size} (${nazwaLoadera})` );
	const zTec = podawane.has( TEC );
	const start = modulStartowy( zTec );
	return [ ( sciezka ) => sciezka === START_KLIENTA ? start : podawane.get( adresPliku( sciezka ) ) ?? null, zTec ];
}

/** Moduł startowy przeglądarki — odpowiednik pliku startowego projektu: podaje silnikowi Preact (i highlight.js dla Tec). */
function modulStartowy( zTec: boolean ): string {
	const linie = [
		`import * as preact from "preact";`,
		zTec ? `import hljs from "highlight.js/lib/common";` : "",
		`import { ozyw } from "${ADRES_PAKIETU}core/page/client-hydrate.ts";`,
		`await ozyw( preact${zTec ? ", hljs" : ""} );`,
	];
	return linie.filter( ( l ) => l !== "" ).join( "\n" );
}

async function findIslands( dir: URL ): Promise<string[]> {
	const out: string[] = [];
	try {
		for await ( const e of Deno.readDir( dir ) ) {
			if ( e.isDirectory ) {
				out.push( ...await findIslands( new URL( e.name + "/", dir ) ) );
			} else if ( ISLAND_FILE.test( e.name ) ) {
				out.push( new URL( e.name, dir ).href );
			}
		}
	} catch ( err ) {
		if ( !( err instanceof Deno.errors.NotFound ) ) throw err;
	}
	return out;
}

/** Tak jak przeglądarka: adresy względne, "/…", "@/…" i części paczki są lokalne; same nazwy bierze import map. */
function resolveLocal( spec: string, referrer: string ): string | null {
	const part = islandFile( spec );
	if ( part !== null ) return new URL( part, PAKIET ).href;
	let url: URL;
	if ( spec.startsWith( "@/" ) ) url = wProjekcie( spec.slice( 2 ) );
	else if ( spec.startsWith( "/" ) ) url = new URL( adresPliku( spec ) );
	else if ( spec.startsWith( "./" ) || spec.startsWith( "../" ) ) {
		url = new URL( spec, referrer );
	} else return null;
	const href = url.href;
	return jestLokalny( href ) ? href : null;
}

/** Fale: transpiluj nowe moduły, znajdź ich lokalne importy, powtórz. Ten sam graf dla obu loaderów. */
async function buildClientGraph( transpiluj: Transpiluj, entries: readonly string[] ): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	const widziane = new Set( entries );
	let fala = [ ...widziane ];
	while ( fala.length > 0 ) {
		const nastepna: string[] = [];
		for ( const [ url, code ] of await transpiluj( fala ) ) {
			out.set( url, code );
			for ( const m of code.matchAll( IMPORT ) ) {
				// dopasowana jest dokładnie jedna z dwóch grup; typ (noUncheckedIndexedAccess) tego nie wie
				const spec = m[1] ?? m[2];
				const dep = spec === undefined ? null : resolveLocal( spec, url );
				if ( dep === null || widziane.has( dep ) ) continue;
				if ( dep.endsWith( "/_ANY.ts" ) ) {
					// beczka wciągnęłaby do przeglądarki wszystkie reeksportowane moduły (także te tylko dla serwera)
					throw new Error( `[client] ${url} importuje beczkę ${dep} — kod przeglądarki (wyspy) importuje pliki bezpośrednio` );
				}
				widziane.add( dep );
				nastepna.push( dep );
			}
		}
		fala = nastepna;
	}
	return out;
}
