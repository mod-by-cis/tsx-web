/**
 * @project-metadata
 * @path ./infra/deno/syntax/partial-hydration-modules.ts
 * @module infra/deno/syntax/partial-hydration-modules
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ..
 */

import { type LoaderName, loadLoader, type Transpile } from "./select.ts";
import { browserFile } from "../../../core/page/parts.ts";
import { BROWSER_START, fileFromPath, isLocal, PACKAGE_PATH, PACKAGE_ROOT } from "../../../core/paths/package.ts";
import { inProject } from "../../../core/paths/project.ts";

// ⚠️TODO: chyba trzeba zmienić adres na nowy , zmiana z core/loader/partial-hydration-modules.ts na infra/deno/syntax/partial-hydration-modules.ts
const CLIENT_ENTRY = new URL(
	"core/page/partial-hydration-runtime.ts",
	PACKAGE_ROOT,
).href;
const TEC = new URL( "core/pipes/Tec.pipe.tsx", PACKAGE_ROOT ).href;

// Importy i reeksporty (`… from "x"`), `import "x"` dla samego skutku i `import("x")` z adresem wpisanym wprost.
// Szukamy ich w gotowym JS, bo jego zapis jest ujednolicony. Adres policzony w kodzie zostaje niezauważony.
const IMPORT = /\bfrom\s*["']([^"']+)["']|\bimport\s*\(?\s*["']([^"']+)["']/g;

/** Moduły dla przeglądarki: kod spod adresu (null — to nie kod przeglądarki) i czy wśród nich jest Tec z paczki. */
export type BrowserModules = readonly [
	code: ( path: string ) => string | null,
	withTec: boolean,
];

/**
 * Wszystko, o co może poprosić przeglądarka: core/page/partial-hydration-runtime.ts paczki, ożywiane komponenty (`entries`:
 * pliki *.hydration.tsx z grafów importów stron, core/server/start.tsx) i pliki, które importują — także części paczki. Transpilowane raz, przy starcie; `deno task dev`
 * uruchamia serwer ponownie po zmianie. Pliki spoza tego grafu (strony, silnik) nigdy nie są podawane.
 */
export async function prepareBrowserModules(
	configFile: URL,
	loaderName: LoaderName,
	entries: readonly string[],
): Promise<BrowserModules> {
	const prepare = await loadLoader( loaderName );
	const served = await buildClientGraph( await prepare( configFile, entries ), [
		CLIENT_ENTRY,
		...entries,
	] );
	console.log( `client modules: ${served.size} (${loaderName})` );
	const withTec = served.has( TEC );
	const start = startModule( withTec );
	return [
		( path ) => path === BROWSER_START ? start : ( served.get( fileFromPath( path ) ) ?? null ),
		withTec,
	];
}

/** Moduł startowy przeglądarki — odpowiednik pliku startowego projektu: podaje silnikowi Preact (i highlight.js dla Tec). */
function startModule( withTec: boolean ): string {
	const lines = [
		`import * as preact from "preact";`,
		withTec ? `import hljs from "highlight.js/lib/common";` : "",
		`import { runHydration } from "${PACKAGE_PATH}core/page/partial-hydration-runtime.ts";`,
		`await runHydration( preact${withTec ? ", hljs" : ""} );`,
	];
	return lines.filter( ( l ) => l !== "" ).join( "\n" );
}

/** Tak jak przeglądarka: adresy względne, "/…", "@/…" i części paczki są lokalne; same nazwy bierze import map. */
function resolveLocal( spec: string, referrer: string ): string | null {
	const part = browserFile( spec );
	if ( part !== null ) return new URL( part, PACKAGE_ROOT ).href;
	let url: URL;
	if ( spec.startsWith( "@/" ) ) url = inProject( spec.slice( 2 ) );
	else if ( spec.startsWith( "/" ) ) url = new URL( fileFromPath( spec ) );
	else if ( spec.startsWith( "./" ) || spec.startsWith( "../" ) ) {
		url = new URL( spec, referrer );
	} else return null;
	const href = url.href;
	return isLocal( href ) ? href : null;
}

/** Fale: transpiluj nowe moduły, znajdź ich lokalne importy, powtórz. Ten sam graf dla obu loaderów. */
async function buildClientGraph(
	transpile: Transpile,
	entries: readonly string[],
): Promise<Map<string, string>> {
	const out = new Map<string, string>();
	const seen = new Set( entries );
	let wave = [ ...seen ];
	while ( wave.length > 0 ) {
		const nextWave: string[] = [];
		for ( const [ url, code ] of await transpile( wave ) ) {
			out.set( url, code );
			for ( const m of code.matchAll( IMPORT ) ) {
				// dopasowana jest dokładnie jedna z dwóch grup; typ (noUncheckedIndexedAccess) tego nie wie
				const spec = m[1] ?? m[2];
				const dep = spec === undefined ? null : resolveLocal( spec, url );
				if ( dep === null || seen.has( dep ) ) continue;
				if ( dep.endsWith( "/_ANY.ts" ) ) {
					// beczka wciągnęłaby do przeglądarki wszystkie reeksportowane moduły (także te tylko dla serwera)
					throw new Error(
						`[client] ${url} importuje beczkę ${dep} — kod przeglądarki importuje pliki bezpośrednio`,
					);
				}
				seen.add( dep );
				nextWave.push( dep );
			}
		}
		wave = nextWave;
	}
	return out;
}
