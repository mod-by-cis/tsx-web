/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/export.ts
 * @module cli/deno-new/cli/jobs/export
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Eksport statyczny (np. GitHub Pages): to, co pokazuje `deno task readText`, zapisane jako pliki w dist/.
 *
 *   deno task ghpages                      → dist/ projektu dla strony pod adresem głównym "/"
 *   BASE=/dot-gener/ deno task ghpages     → dist/ dla https://j-cis.github.io/dot-gener/
 *
 * Strony renderuje ten sam serwer (core/server/start.tsx), wywoływany w pamięci — bez portu.
 * Różnice względem serwera, wymuszone przez hosting samych plików:
 *  - adresy od "/" w href i src dostają przedrostek BASE (strona projektu leży pod /<repozytorium>/);
 *  - moduły klienta zapisujemy jako *.ts.js / *.tsx.js: GitHub Pages podaje .ts jako video/mp2t,
 *    a przeglądarka uruchamia moduł tylko z typem JavaScript. Import map kieruje na nie dawne adresy
 *    (@/…, /… i względne), więc kod modułów zostaje bajt w bajt taki, jak podaje serwer;
 *  - 404.html (GitHub Pages pokazuje go pod każdym nieistniejącym adresem) to odpowiedź serwera na /404.
 */
import { browserFile, browserFiles } from "../../../../core/page/parts.ts";
import { PACKAGE_PATH } from "../../../../core/paths/package.ts";
import { inProject } from "../../../../core/paths/project.ts";

/** Przedrostek adresów: "/" albo "/repozytorium/" — zawsze z ukośnikiem na obu końcach. */
const BASE = `/${( Deno.env.get( "BASE" ) ?? "" ).replace( /^\/+|\/+$/g, "" )}/`.replace(
	"//",
	"/",
);

/** Importy w JS (jak IMPORT w partial-hydration-modules.ts): `… from "x"`, `import "x"`, `import("x")`. */
const IMPORT = /\bfrom\s*["']([^"']+)["']|\bimport\s*\(?\s*["']([^"']+)["']/g;
/** Moduły klienta, których żąda HTML: <script src="…ts"> i ożywiane komponenty (data-hydration). */
const MODULE_IN_HTML = /\s(?:src|data-hydration)="(\/[^"]+\.tsx?)"/g;

/** Zapisuje stronę do dist/ projektu. `fetchPath` pyta serwer w pamięci o stronę lub moduł pod podaną ścieżką. */
export async function exportPages(
	fetchPath: ( path: string ) => Response | Promise<Response>,
	pageAddresses: readonly string[],
): Promise<void> {
	const DIST = inProject( "dist/" );
	await Deno.remove( DIST, { recursive: true } ).catch( ( error ) => {
		if ( !( error instanceof Deno.errors.NotFound ) ) throw error;
	} );
	const assets = await copyDir( inProject( "web/assets/" ), DIST );

	// --- strony i 404 (HTML z serwera) ---
	const pages = new Map<string, string>(); // plik w dist/ → HTML
	for ( const address of pageAddresses ) {
		pages.set(
			address === "/" ? "index.html" : `${address.slice( 1 )}/index.html`,
			await text( address, [ 200 ] ),
		);
	}
	pages.set( "404.html", await text( "/404", [ 404, 200 ] ) );

	// --- moduły klienta: z HTML, a dalej po importach (jak buildClientGraph w partial-hydration-modules.ts) ---
	const modules = new Map<string, string>(); // ścieżka (np. /@tsx-web/core/page/partial-hydration-runtime.ts) → JS
	const fromHtml = new Set(
		[ ...pages.values() ].flatMap( ( html ) => [ ...html.matchAll( MODULE_IN_HTML ) ].map( ( m ) => m[1] ?? "" ) ),
	);
	const queue = [ ...fromHtml ].filter( ( s ) => s !== "" );
	for ( let path = queue.pop(); path !== undefined; path = queue.pop() ) {
		if ( modules.has( path ) ) continue;
		const response = await fetchPath( path );
		if (
			response.status !== 200
			|| !response.headers.get( "content-type" )?.startsWith( "text/javascript" )
		) {
			const message = `${path}: serwer nie podaje go jako modułu (HTTP ${response.status})`;
			if ( fromHtml.has( path ) ) throw new Error( message );
			console.warn( `pomijam ${message}` ); // import znaleziony wyrażeniem w tekście — serwer też by go nie podał
			continue;
		}
		const js = await response.text();
		modules.set( path, js );
		for ( const m of js.matchAll( IMPORT ) ) {
			const dep = localModule( m[1] ?? m[2] ?? "", path );
			if ( dep !== null && !modules.has( dep ) ) queue.push( dep );
		}
	}

	// --- zapis ---
	// import map: każdy moduł pod każdym adresem, pod którym przeglądarka może go zażądać → jego plik *.js
	const redirects = {
		...Object.fromEntries(
			[ ...modules.keys() ].flatMap( ( s ) => [
				[ `@${s}`, toJs( s ) ],
				[ s, toJs( s ) ],
				[ `${BASE}${s.slice( 1 )}`, toJs( s ) ],
			] ),
		),
		// części paczki: @cis/tsx-web/… → ich plik *.js
		...Object.fromEntries(
			browserFiles().map( ( [ spec, file ] ) => [ spec, toJs( PACKAGE_PATH + file ) ] ),
		),
	};
	for ( const [ file, html ] of pages ) await writeFile( new URL( file, DIST ), rewrite( html ) );
	for ( const [ path, js ] of modules ) await writeFile( new URL( `${path.slice( 1 )}.js`, DIST ), js );
	console.log(
		`eksport → dist/ (baza ${BASE}) — strony: ${pageAddresses.length}, 404.html, moduły klienta: ${modules.size}, pliki z web/assets/: ${assets}`,
	);

	/** Treść odpowiedzi serwera; inny status niż oczekiwany to błąd eksportu. */
	async function text(
		path: string,
		statuses: readonly number[],
	): Promise<string> {
		const response = await fetchPath( path );
		if ( !statuses.includes( response.status ) ) {
			throw new Error(
				`${path}: HTTP ${response.status}, oczekiwano ${statuses.join( " lub " )}`,
			);
		}
		return await response.text();
	}

	/** HTML z serwera → HTML dla dist/: import map z BASE i *.js, adresy od "/" z przedrostkiem BASE. */
	function rewrite( html: string ): string {
		let importMapCount = 0;
		const result = html
			.replace(
				/(<script type="importmap">)(.*?)(<\/script>)/s,
				( _, openTag: string, json: string, closeTag: string ) => {
					importMapCount++;
					const exportsMap: { imports: Record<string, string> } = JSON.parse( json );
					exportsMap.imports = {
						...exportsMap.imports,
						"@/": BASE,
						...redirects,
					};
					return openTag + JSON.stringify( exportsMap ) + closeTag;
				},
			)
			.replace(
				/(\s(?:href|src)=")(\/(?!\/)[^"]*)"/g,
				( _, attribute: string, path: string ) => {
					return `${attribute}${modules.has( path ) ? toJs( path ) : BASE + path.slice( 1 )}"`;
				},
			);
		if ( importMapCount !== 1 ) {
			throw new Error(
				`oczekiwano jednej <script type="importmap"> na stronie, jest ${importMapCount}`,
			);
		}
		return result;
	}
}

// ——— pomocnicze ———

/** Ścieżka lokalnego modułu albo null (import map / https) — jak resolveLocal w partial-hydration-modules.ts. */
function localModule( spec: string, importer: string ): string | null {
	const part = browserFile( spec );
	if ( part !== null ) return PACKAGE_PATH + part;
	if ( spec.startsWith( "@/" ) ) return spec.slice( 1 );
	if ( spec.startsWith( "/" ) ) return spec;
	if ( spec.startsWith( "./" ) || spec.startsWith( "../" ) ) return new URL( spec, `http://x${importer}` ).pathname;
	return null;
}

/** Adres pliku *.js w dist/ dla ścieżki modułu. */
function toJs( path: string ): string {
	return `${BASE}${path.slice( 1 )}.js`;
}

async function writeFile( url: URL, content: string ): Promise<void> {
	await Deno.mkdir( new URL( "./", url ), { recursive: true } );
	await Deno.writeTextFile( url, content );
}

/** Kopiuje katalog rekurencyjnie; zwraca liczbę plików. */
async function copyDir( z: URL, target: URL ): Promise<number> {
	await Deno.mkdir( target, { recursive: true } );
	let count = 0;
	for await ( const entry of Deno.readDir( z ) ) {
		const name = encodeURIComponent( entry.name );
		if ( entry.isDirectory ) {
			count += await copyDir(
				new URL( `${name}/`, z ),
				new URL( `${name}/`, target ),
			);
		} else if ( entry.isFile ) {
			await Deno.copyFile( new URL( name, z ), new URL( name, target ) );
			count++;
		}
	}
	return count;
}
