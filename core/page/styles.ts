/**
 * @project-metadata
 * @path ./core/page/styles.ts
 * @module core/page/styles
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Składanie CSS strony z plików-rodzeństwa w warstwach kaskady (@layer) i wykrywanie osieroconych arkuszy.
 */

/**
 * CSS strony złożony z plików-rodzeństwa, w warstwach kaskady (od najsłabszej):
 *
 *   shell     core/page/theme.css (w paczce) — domyślne zmienne motywu (:root)
 *             core/page/shell.css (w paczce) — baza każdej strony
 *             core/routes/guidebar.css (w paczce) — nawigacja każdej strony
 *   element   Tec, Tex i elementy z paczki — części, których strona używa (core/page/parts.ts)
 *             X.element(s).css, X.hydration.css, X.pipe(s).css — komponenty, których strona używa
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

import { codeText } from "./code-text.ts";
import guidebarCss from "../routes/guidebar.css" with { type: "text" };
import pageCss from "./shell.css" with { type: "text" };
import themeCss from "./theme.css" with { type: "text" };
import { getPart, isPart, type PartAddress } from "./parts.ts";
import { hostFs } from "../paths/fs.ts";
import { inProject, projectRoot } from "../paths/project.ts";

/** [warstwa, plik]: X.<końcówka>.tsx gdziekolwiek w projekcie → jego X.<końcówka>.css w warstwie. */
const KINDS = [
	[ "element", /\.elements?\.tsx$/ ],
	[ "element", /\.hydration\.tsx$/ ],
	[ "element", /\.pipes?\.tsx$/ ],
	[ "fragment", /\.fragments?\.tsx$/ ],
] as const satisfies readonly (readonly [
	layer: "element" | "fragment",
	file: RegExp,
])[];

/** Ożywiany komponent: jego kod idzie do przeglądarki (infra/deno/syntax/partial-hydration-modules.ts). */
export const HYDRATION_FILE = /\.hydration\.tsx$/;

/** Folder, którego serwer nie przetwarza, tylko podaje pliki takie, jakie są. */
export const ASSETS = "web/assets/";

/** Moduł projektu, który może być komponentem: w katalogu projektu, ale nie w web/assets/. */
const inProjectOutsideAssets = ( url: string ) => url.startsWith( projectRoot() ) && !url.startsWith( inProject( ASSETS ).href );

/**
 * Beczka: plik `_ANY.ts` z samymi reeksportami (`export * from "./X.element.tsx";`). Import z beczki
 * dołącza do grafu tylko pliki, które eksportują zaimportowane nazwy — CSS pozostałych nie trafia na stronę.
 */
export const BARREL = "_ANY.ts";
const isBarrel = ( url: string ) => url.endsWith( `/${BARREL}` );

/** Statyczny import lub reeksport: [import|export, "type " (same typy), klauzula, specyfikator]. */
const IMPORT_FROM = /\b(import|export)\s+(type\s+)?([^;'"()=]*?)\s*from\s*["']([^"']+)["']/g;
/** Import bez nazw: `import "x"` i `import("x")`. */
const BARE_IMPORT = /\bimport\s*(?:\(\s*)?["']([^"']+)["']/g;
/** Nazwy eksportowane przez moduł: deklaracje i `export { a, b as c }` (bez `from`). */
const EXPORT_DECLARATION = /\bexport\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|enum|interface|type)\s+([A-Za-z_$][\w$]*)/g;
const EXPORT_LIST = /\bexport\s*\{([^}]*)\}\s*(?!\s*from)/g;

/**
 * Wszystkie lokalne moduły (URL-e file:) i części paczki osiągalne importami z `inputs`
 * (index.tsx strony i jej ramy _layout.tsx), posortowane; beczki rozwiązane po nazwach.
 */
export async function usedModules( inputs: readonly URL[] ): Promise<string[]> {
	const result = new Set<string>();
	for ( const input of inputs ) for ( const url of await graph( input ) ) result.add( url );
	return [ ...result ].toSorted();
}

/**
 * Zawartość <style> dla strony. `used`: wynik `usedModules`; `layoutCss`: pliki _layout.css jej ram,
 * od zewnętrznej; `routeCss`: plik index.css obok index.tsx (dla 404 — brak). Zwraca też części paczki, których strona używa.
 */
export async function pageStyles(
	used: readonly string[],
	layoutCss: readonly URL[],
	routeCss?: URL,
): Promise<readonly [ css: string, usedParts: readonly PartAddress[] ]> {
	const usedParts = used.filter( isPart );
	const modules = used.filter(
		( url ) => !isPart( url ) && inProjectOutsideAssets( url ),
	);
	/** CSS-rodzeństwo modułów strony, które należą do warstwy `w`. */
	const siblingCss = ( w: "element" | "fragment" ) =>
		Promise.all(
			modules
				.filter( ( url ) => KINDS.some( ( [ layer, file ] ) => layer === w && file.test( url ) ) )
				.map( ( url ) => readText( new URL( url.replace( /\.tsx$/, ".css" ) ) ) ),
		);
	const parts = [
		shellCss(),
		layer( "element", [
			...new Set( usedParts.flatMap( ( d ) => getPart( d )[0] ) ),
			...( await siblingCss( "element" ) ),
		] ),
		layer( "fragment", await siblingCss( "fragment" ) ),
		layer( "layout", await Promise.all( layoutCss.map( readText ) ) ),
		layer( "route", [ routeCss ? await readText( routeCss ) : null ] ),
	];
	return [ parts.filter( ( c ) => c !== "" ).join( "\n" ), usedParts ];
}

/** Kolejność warstw i baza każdej strony; cały CSS strony 404. */
export const shellCss = (): string => `@layer shell, element, fragment, layout, route;\n${layer( "shell", [ themeCss, pageCss, guidebarCss ] )}`;

/** CSS komponentów, fragmentów i ram bez rodzeństwa .tsx — ostrzeżenie przy starcie serwera. */
export async function orphanCss(): Promise<string[]> {
	return await orphanCssIn( new URL( projectRoot() ) );
}

/** CSS, który ma sens tylko obok pliku .tsx o tej samej nazwie. */
const COMPONENT_CSS = /(?:\.(?:elements?|hydration|pipes?|fragments?)|^_layout)\.css$/;

/** Pomijamy foldery ukryte i zaczynające się od „_”, a także trash/, dist/ i web/assets/. */
async function orphanCssIn( directory: URL ): Promise<string[]> {
	const result: string[] = [];
	for await ( const entry of hostFs().readDir( directory ) ) {
		if ( entry.isDirectory ) {
			const url = new URL( `${encodeURIComponent( entry.name )}/`, directory );
			if (
				/^[._]/.test( entry.name )
				|| url.href === inProject( "trash/" ).href
				|| url.href === inProject( "dist/" ).href
				|| url.href === inProject( ASSETS ).href
			) continue;
			result.push( ...( await orphanCssIn( url ) ) );
		} else if ( COMPONENT_CSS.test( entry.name ) ) {
			const url = new URL( encodeURIComponent( entry.name ), directory );
			if ( !( await exists( new URL( url.href.replace( /\.css$/, ".tsx" ) ) ) ) ) result.push( path( url.href ) );
		}
	}
	return result;
}

// ——— pomocnicze ———

/** Moduły osiągalne importami z jednego pliku. */
async function graph( input: URL ): Promise<Set<string>> {
	const visited = new Set<string>();
	const queue = [ input.href ];
	for ( let url = queue.pop(); url !== undefined; url = queue.pop() ) {
		if ( visited.has( url ) ) continue;
		if ( isPart( url ) ) {
			visited.add( url );
			continue;
		}
		const source = await readText( new URL( url ) );
		const code = source === null ? null : codeText( source );
		if ( code === null ) continue; // import znaleziony wyrażeniem w tekście — pomijamy
		visited.add( url );
		for ( const dep of await dependencies( code, url ) ) if ( !visited.has( dep ) ) queue.push( dep );
	}
	return visited;
}

/** Lokalne moduły, których kod `code` (z pliku `url`) faktycznie używa; import przez beczkę → pliki z tymi nazwami. */
async function dependencies( code: string, url: string ): Promise<string[]> {
	const result: string[] = [];
	for (
		const [ , , typeOnly, clause = "", spec = "" ] of code.matchAll(
			IMPORT_FROM,
		)
	) {
		if ( typeOnly ) continue; // `import type` / `export type … from` nie wpływa na wygląd
		const dep = localModule( spec, url );
		if ( dep === null ) continue;
		if ( !isBarrel( dep ) ) result.push( dep );
		else result.push( ...( await fromBarrel( dep, clauseNames( clause ) ) ) );
	}
	for ( const [ , spec = "" ] of code.matchAll( BARE_IMPORT ) ) {
		const dep = localModule( spec, url );
		if ( dep !== null ) result.push( ...( isBarrel( dep ) ? await fromBarrel( dep, [ "*" ] ) : [ dep ] ) );
	}
	return result;
}

/** Nazwy z klauzuli importu/reeksportu: `{ a, b as c, type d }` → [a, b]; `* as x`, `*` → ["*"]; `x` → ["default"]. */
function clauseNames( clause: string ): string[] {
	const names: string[] = [];
	const braces = clause.match( /\{([^}]*)\}/ );
	if ( braces ) {
		for ( const part of ( braces[1] ?? "" ).split( "," ) ) {
			const [ name = "" ] = part.trim().split( /\s+as\s+/ );
			if ( name !== "" && !name.startsWith( "type " ) ) names.push( name );
		}
	}
	const rest = clause
		.replace( /\{[^}]*\}/, "" )
		.replace( /,/g, " " )
		.trim();
	if ( rest.includes( "*" ) ) names.push( "*" );
	else if ( rest !== "" ) names.push( "default" );
	return names;
}

/** Pliki z beczki, które eksportują podane nazwy ("*" → wszystkie). */
async function fromBarrel(
	barrel: string,
	names: readonly string[],
): Promise<string[]> {
	const exportsMap = await barrelMap( barrel );
	if ( names.includes( "*" ) ) return [ ...new Set( exportsMap.values() ) ];
	const result: string[] = [];
	for ( const name of names ) {
		const file = exportsMap.get( name );
		if ( file !== undefined ) result.push( file );
		// z części paczki znamy tylko wartości, więc nieznana nazwa może być jego typem (typ nie wpływa na wygląd)
		else if ( ![ ...exportsMap.values() ].some( isPart ) ) console.warn( `${path( barrel )}: żaden plik nie eksportuje „${name}”` );
	}
	return result;
}

/** nazwa → plik, który ją eksportuje; z reeksportów beczki (także beczek zagnieżdżonych). */
const barrelMaps = new Map<string, Promise<Map<string, string>>>();
function barrelMap( barrel: string ): Promise<Map<string, string>> {
	let exportsMap = barrelMaps.get( barrel );
	if ( exportsMap === undefined ) barrelMaps.set( barrel, exportsMap = buildBarrelMap( barrel ) );
	return exportsMap;
}
async function buildBarrelMap( barrel: string ): Promise<Map<string, string>> {
	const exportsMap = new Map<string, string>();
	for (
		const [ , keyword, typeOnly, clause = "", spec = "" ] of codeText(
			( await readText( new URL( barrel ) ) ) ?? "",
		).matchAll( IMPORT_FROM )
	) {
		if ( keyword !== "export" || typeOnly ) continue;
		const file = localModule( spec, barrel );
		if ( file === null ) continue;
		const names = clauseNames( clause );
		const exported = isBarrel( file ) ? await barrelMap( file ) : new Map( ( await exportNames( file ) ).map( ( n ) => [ n, file ] as const ) );
		for ( const [ name, sourceFile ] of exported ) if ( names.includes( "*" ) || names.includes( name ) ) exportsMap.set( name, sourceFile );
	}
	return exportsMap;
}

/** Nazwy eksportowane przez zwykły moduł (deklaracje i `export { … }`); `export *` nie przenosi `default`. */
async function exportNames( file: string ): Promise<string[]> {
	if ( isPart( file ) ) return Object.keys( await getPart( file )[1]() );
	const code = codeText( ( await readText( new URL( file ) ) ) ?? "" );
	const names = [ ...code.matchAll( EXPORT_DECLARATION ) ].map( ( [ , n = "" ] ) => n );
	for ( const [ , list = "" ] of code.matchAll( EXPORT_LIST ) ) {
		for ( const part of list.split( "," ) ) {
			const [ , alias = part.trim() ] = part.trim().split( /\s+as\s+/ );
			if ( alias !== "" && !alias.startsWith( "type " ) ) names.push( alias.trim() );
		}
	}
	return names;
}

/** Ścieżka względem projektu, do komunikatów. */
const path = ( url: string ) => url.startsWith( projectRoot() ) ? decodeURIComponent( url.slice( projectRoot().length ) ) : url;

/** URL lokalnego modułu .ts/.tsx, część paczki (np. "@cis/tsx-web/elements/table") albo null (import map, https, jsr, json…). */
function localModule( spec: string, importer: string ): string | null {
	if ( isPart( spec ) ) return spec;
	const url = spec.startsWith( "@/" ) ? inProject( spec.slice( 2 ) ) : spec.startsWith( "./" ) || spec.startsWith( "../" ) ? new URL( spec, importer ) : null;
	return url !== null && /\.tsx?$/.test( url.pathname ) ? url.href : null;
}

/** Treść pliku albo null, gdy go nie ma (CSS jest opcjonalny). */
function readText( url: URL ): Promise<string | null> {
	return hostFs().readTextFile( url );
}

function exists( url: URL ): Promise<boolean> {
	return hostFs().isFile( url );
}

/** @layer nazwa { … } z niepustych części; "" gdy nic nie ma. */
function layer( name: string, parts: readonly (string | null)[] ): string {
	const content = parts
		.filter( ( c ): c is string => c !== null && c.trim() !== "" )
		.join( "\n" );
	return content === "" ? "" : `@layer ${name} {\n${content}\n}`;
}
