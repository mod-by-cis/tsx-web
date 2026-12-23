/**
 * @project-metadata
 * @path ./core/server/start.tsx
 * @module core/server/start
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Start serwera: ustawienia, trasy, nawigacja, renderowanie stron i eksport statyczny.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { type Context, Hono } from "@hono/hono";
import { Error404PageNotFound } from "../routes/not-found.tsx";
import { type Config, readConfig, type WarnOnly } from "../config/project.ts";
import { buildSiteGuide, type RoutesCluster, type RoutesGuide, type SiteGuide } from "../routes/guidebar.tsx";
import { CLUSTER_FILE, findClusters } from "../routes/clusters.ts";
import { checkLibraries } from "../config/library-versions.ts";
import { isDevMode } from "./mode.ts";
import { errorPage } from "../page/error-page.ts";
import { type DenoConfig, importMap, katexStylesheet, readDenoConfig } from "../config/importmap.ts";
import { type ProvidedHljs, type ProvidedKatex, provideHljs, provideKatex } from "../pipes/libraries.ts";
import { PageShell, setShellOptions } from "../page/shell.tsx";
import { h, type ProvidedPreact, providePreact } from "../preact/bridge.ts";
import { hostFs } from "../paths/fs.ts";
import { inProject, setProject } from "../paths/project.ts";
import { importFile } from "../paths/import-file.ts";
import { serveAssets } from "./assets.ts";
import { usesPart } from "../page/parts.ts";
import { ASSETS, HYDRATION_FILE, orphanCss, pageStyles, setResetSwitches, shellCss, usedModules } from "../page/styles.ts";
import { findLayouts } from "../routes/layouts.ts";
import { collectParts, PARTS_PATH, PartsOverview } from "../routes/parts-overview.tsx";
import { checkStateScope, findStates } from "../routes/state-scope.ts";
import { prepareBrowserModules } from "../../infra/deno/syntax/partial-hydration-modules.ts";
import type { ComponentChildren, FunctionComponent, VNode } from "../preact/types.ts";

/** Biblioteki, które projekt podaje silnikowi (powód: core/preact/bridge.ts). */
export interface Provided {
	/** `import * as preact from "preact"` */
	readonly preact: ProvidedPreact;
	/** `import { renderToString } from "preact-render-to-string"` */
	// deno-lint-ignore no-explicit-any
	readonly renderToString: ( node: any ) => string;
	/** `import hljs from "highlight.js/lib/common"` — potrzebne, gdy strona używa Tec z kolorami */
	readonly hljs?: ProvidedHljs;
	/** `import katex from "katex"` — potrzebne, gdy strona używa Tex */
	readonly katex?: ProvidedKatex;
}

/** Działający silnik: odpowiada na zapytania i zna adresy wszystkich stron. */
export type Engine = readonly [ answer: ( request: Request ) => Response | Promise<Response>, addresses: readonly string[] ];

/** Strona wczytana przez silnik: adres, plik, moduł, ramy z modułami i graf importów strony z ramami. */
type LoadedPage = readonly [ address: string, file: URL, pageModule: PageModule, layouts: readonly (readonly [ file: URL, pageModule: LayoutModule ])[], used: readonly string[] ];

/** Wynik loadPages: ustawienia projektu, deno.json, ożywiane komponenty, strony, adresy, nawigacja i opis stron. */
export type LoadedSite = readonly [
	config: readonly [ language: string, defaultTitle: string, browserImports: readonly string[], loader: Config["loader"] ],
	denoConfig: DenoConfig,
	hydrated: readonly string[],
	pages: readonly LoadedPage[],
	addresses: readonly string[],
	guide: SiteGuide,
	routes: readonly RouteInfo[],
	/** błędy zamienione na ostrzeżenia przez [dev] warn-only; poza trybem dev zawsze puste */
	warnings: readonly string[],
];

/** Strona tak, jak ją widzi silnik: adres, własny `title` (albo brak), `guide`, ramy i pliki stanu od zewnętrznych (dla polecenia `routes`). */
export type RouteInfo = readonly [ address: string, title: string | undefined, guide: RoutesGuide | undefined, layouts: readonly URL[], states: readonly URL[] ];

/**
 * Moduł strony: domyślny eksport to komponent; opcjonalny `export const title = "…"` to <title>,
 * a opcjonalny `export const guide = RoutesGuide( { pos, name?, tag? } )` — jej miejsce w nawigacji (core/routes/guidebar.tsx).
 */
interface PageModule {
	readonly default: FunctionComponent;
	readonly title?: string;
	readonly guide?: RoutesGuide;
}

/** Moduł _cluster.ts: nazwa grupy nawigacji, która nie jest stroną. */
interface ClusterModule {
	readonly cluster?: RoutesCluster;
}

/** Moduł ramy (_layout.tsx): domyślny eksport to komponent, który dostaje stronę jako `children`. */
interface LayoutModule {
	readonly default: FunctionComponent<{ children?: ComponentChildren }>;
}

/** [adres, plik] każdego index.tsx w katalogu i podkatalogach; folder zaczynający się od „_” nie jest adresem. */
async function* findPages( directory: URL, address: string ): AsyncGenerator<readonly [ address: string, file: URL ]> {
	for await ( const entry of hostFs().readDir( directory ) ) {
		if ( entry.isFile && entry.name === "index.tsx" ) yield [ address === "" ? "/" : address, new URL( "index.tsx", directory ) ];
		else if ( entry.isDirectory && !entry.name.startsWith( "_" ) ) yield* findPages( new URL( `${encodeURIComponent( entry.name )}/`, directory ), `${address}/${entry.name}` );
	}
}

/**
 * Wczytuje strony projektu tak, jak widzi je silnik: ustawia projekt i biblioteki, szuka stron i ich ram,
 * sprawdza zasięg _state.ts, importuje moduły stron i ram i buduje nawigację. Błędy zatrzymują start.
 * Kodu przeglądarki nie przygotowuje: to robi createEngine, a polecenie `routes` (cli/routes.ts) go nie potrzebuje.
 * `checkVersions = false`: bez porównania bibliotek ze spisem, bo `doctor` (cli/doctor/) robi to sam, wcześniej.
 */
export async function loadPages( startFile: string, { preact, hljs, katex }: Provided, checkVersions = true ): Promise<LoadedSite> {
	// najpierw to, z czego korzystają moduły stron i części paczki
	setProject( startFile );
	providePreact( preact );
	provideHljs( hljs );
	provideKatex( katex );
	// granice błędów (ErrorBoundary) także w renderToString; preact-render-to-string ma je domyślnie wyłączone
	preact.options.errorBoundaries = true;

	const {
		lang: language,
		title: defaultTitle,
		"browser-imports": browserImports,
		loader: baseLoader,
		CssDisabledNormalize: disabledNormalize,
		CssDisabledHardReset: disabledHardReset,
		GuideBarAxis: guideBarAxis,
		GuideBarColPinned: guideBarColPinned,
		StickyHeadings: stickyHeadings,
		dev,
	} = await readConfig();
	setResetSwitches( [ disabledNormalize, disabledHardReset ] );
	setShellOptions( [ guideBarAxis, stickyHeadings, guideBarColPinned ] );
	const loader = isDevMode() && dev.loader !== undefined ? dev.loader : baseLoader;
	if ( isDevMode() && dev.loader !== undefined ) {
		console.warn( `tsx-web [dev]: aktywny testowy loader „${dev.loader}”` );
	}
	// [dev] warn-only: w trybie dev te błędy nie zatrzymują startu, tylko trafiają do terminala i na pasek strony
	const softened: readonly WarnOnly[] = isDevMode() ? dev["warn-only"] : [];
	const warnings: string[] = [];
	const warn = ( message: string ) => {
		warnings.push( message );
		console.warn( `tsx-web [dev] warn-only: ${message}` );
	};
	const check = ( kind: WarnOnly, run: () => void ) => {
		try {
			run();
		} catch ( error ) {
			if ( !softened.includes( kind ) ) throw error;
			warn( ( error as Error ).message );
		}
	};
	const [ denoConfigFile, denoImports ] = await readDenoConfig();
	if ( checkVersions ) check( "libraries", () => checkLibraries( [ denoConfigFile, denoImports ] ) );

	const pageFiles = ( await Array.fromAsync( findPages( inProject( "web/routes/" ), "" ) ) ).toSorted( ( [ a ], [ b ] ) => a.localeCompare( b ) );
	// ramy i graf importów każdej strony: z grafów bierzemy ożywiane komponenty i sprawdzamy zasięg _state.ts
	const graphs = await Promise.all( pageFiles.map( async ( [ , file ] ) => {
		const layouts = await findLayouts( file );
		const used = await usedModules( [ file, ...layouts ] );
		check( "state-scope", () => checkStateScope( file, used ) );
		return [ layouts, used ] as const;
	} ) );
	const hydrated = [ ...new Set( graphs.flatMap( ( [ , used ] ) => used.filter( ( url ) => HYDRATION_FILE.test( url ) ) ) ) ].toSorted();
	for ( const url of hydrated ) {
		if ( url.startsWith( inProject( ASSETS ).href ) ) {
			throw new Error( `${url}: ożywiany komponent nie może leżeć w ${ASSETS} — serwer podaje stamtąd pliki bez zamiany na JavaScript` );
		}
	}
	// najpierw wszystkie moduły: nawigacja potrzebuje wpisów wszystkich stron, zanim przyjdzie pierwsze żądanie
	const loadedPages: LoadedPage[] = [];
	for ( const [ [ address, file ], [ layouts, used ] ] of pageFiles.map( ( s, i ) => [ s, graphs[i] ?? [ [], [] ] ] as const ) ) {
		const pageModule = await importFile<PageModule>( file );
		if ( typeof pageModule.default !== "function" ) throw new Error( `${file.pathname}: brak domyślnego eksportu komponentu strony` );
		const layoutModules: (readonly [ URL, LayoutModule ])[] = [];
		for ( const layout of layouts ) {
			const m = await importFile<LayoutModule>( layout );
			if ( typeof m.default !== "function" ) throw new Error( `${layout.pathname}: brak domyślnego eksportu komponentu ramy` );
			layoutModules.push( [ layout, m ] );
		}
		loadedPages.push( [ address, file, pageModule, layoutModules, used ] );
	}
	const pageAddresses = pageFiles.map( ( [ address ] ) => address );
	// nazwy grup bez stron: pliki _cluster.ts z eksportem `cluster`
	const clusters: (readonly [ RoutesCluster, string ])[] = [];
	for await ( const file of findClusters( inProject( "web/routes/" ) ) ) {
		const { cluster } = await importFile<ClusterModule>( file );
		if ( cluster === undefined ) throw new Error( `${file.pathname}: brak eksportu \`cluster\` (${CLUSTER_FILE}: export const cluster = RoutesCluster( { pos, name } ))` );
		clusters.push( [ cluster, file.pathname ] );
	}
	const guide = buildSiteGuide(
		loadedPages.flatMap( ( [ address, file, { guide } ] ) => guide === undefined ? [] : [ [ address, guide, file.pathname ] as const ] ),
		pageAddresses,
		softened.includes( "guide" ) ? warn : undefined,
		clusters,
	);

	const routes = await Promise.all(
		loadedPages.map( async (
			[ address, file, { title, guide }, layouts ],
		): Promise<RouteInfo> => [ address, title, guide, layouts.map( ( [ url ] ) => url ), await findStates( file ) ] ),
	);
	return [ [ language, defaultTitle, browserImports, loader ], [ denoConfigFile, denoImports ], hydrated, loadedPages, pageAddresses, guide, routes, warnings ];
}

/**
 * Przygotowuje silnik dla projektu. Portu nie otwiera i nie wie nic o poleceniach; łączy to mod.ts.
 *
 * Strony to pliki web/routes/**\/index.tsx, a ich katalog to adres:
 *   web/routes/index.tsx                  → /
 *   web/routes/dokumentacja/index.tsx     → /dokumentacja   (i /dokumentacja/)
 *   web/routes/a/b/index.tsx              → /a/b
 * Nowy katalog z index.tsx = nowa strona; serwer skanuje przy starcie (--watch restartuje go po zmianie).
 * Folder zaczynający się od „_” nie jest adresem. W folderze trasy mogą leżeć też:
 *   _layout.tsx  rama tej strony i stron pod nią (core/routes/layouts.ts), z _layout.css w warstwie `layout`
 *   _state.ts    stan tej strony i stron pod nią (core/routes/state-scope.ts, core/page/state.ts)
 *
 * `headScript`: dodatkowy skrypt w <head> każdej strony, np. samoczynne przeładowanie przy testach.
 */
export async function createEngine( startFile: string, provided: Provided, headScript?: string ): Promise<Engine> {
	const { renderToString } = provided;
	const [ [ language, defaultTitle, browserImports, loader ], [ denoConfigFile, denoImports ], hydrated, loadedPages, pageAddresses, guide, , warnings ] = await loadPages(
		startFile,
		provided,
	);
	const app = new Hono();

	const [ browserCode, withTec ] = await prepareBrowserModules( denoConfigFile, loader, hydrated );
	// ożywiany komponent z Tec potrzebuje highlight.js także w przeglądarce
	const browserImportMap = importMap( denoImports, withTec && !browserImports.includes( "highlight.js/" ) ? [ ...browserImports, "highlight.js/" ] : browserImports );

	/** HTML strony: szkielet, nawigacja (zaznacza gałąź `address`) i treść. */
	const page = ( title: string, body: VNode, css: string, address: string, katexCss?: string ) =>
		"<!DOCTYPE html>" + renderToString(
			<PageShell
				title={title}
				language={language}
				css={css}
				katexCss={katexCss}
				importMap={browserImportMap}
				guide={guide}
				address={address}
				headScript={headScript}
				dev={isDevMode()}
				warnings={warnings}
			>
				{body}
			</PageShell>,
		);

	for ( const [ address, file, pageModule, layouts, used ] of loadedPages ) {
		const { default: Page, title = defaultTitle } = pageModule;
		// CSS: baza + komponenty z grafu importów strony i jej ram + _layout.css ram + index.css obok index.tsx (core/page/styles.ts)
		const [ css, usedParts ] = await pageStyles( used, layouts.map( ( [ layout ] ) => new URL( "_layout.css", layout ) ), new URL( "index.css", file ) );
		const katexCss = usesPart( usedParts, "@cis/tsx-web/pipes/tex" ) ? katexStylesheet( denoImports ) : undefined;
		// strona w ramach: od wewnętrznej do zewnętrznej
		const content = () => layouts.reduceRight<VNode>( ( child, [ , { default: Layout } ] ) => <Layout>{child}</Layout>, <Page /> );
		const handler = ( c: Context ) => c.html( page( title, content(), css, address, katexCss ) );
		app.get( address, handler );
		if ( address !== "/" ) app.get( `${address}/`, handler );
	}

	// dev: strona /__parts z częściami wszystkich stron i ich podglądem (core/routes/parts-overview.tsx)
	if ( isDevMode() ) {
		const parts = await collectParts( loadedPages.map( ( [ address, , , , used ] ) => [ address, used ] as const ) );
		const allUsed = [ ...new Set( loadedPages.flatMap( ( [ , , , , used ] ) => used ) ) ].toSorted();
		const [ partsCss, partsUsed ] = await pageStyles( allUsed, [] );
		const partsKatex = usesPart( partsUsed, "@cis/tsx-web/pipes/tex" ) ? katexStylesheet( denoImports ) : undefined;
		app.get( PARTS_PATH, ( c ) => c.html( page( "Części projektu", <PartsOverview rows={parts} />, partsCss, PARTS_PATH, partsKatex ) ) );
	}

	console.log( `pages: ${pageAddresses.join( " " )}` );
	if ( isDevMode() ) console.log( `parts: ${PARTS_PATH}` );
	for ( const css of await orphanCss() ) console.warn( `${css}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę` );

	// --- 404: wszystko, czego nie obsłużyły strony, kod przeglądarki ani web/assets/ → mapa stron ---
	// strona 404 należy do silnika: ma tylko CSS powłoki
	const css404 = shellCss();
	app.notFound( ( c ) => c.html( page( "404 — nie ma takiej strony", <Error404PageNotFound address={c.req.path} pages={pageAddresses} />, css404, c.req.path ), 404 ) );

	// --- kod przeglądarki: moduł startowy, ożywiane komponenty i to, co importują ---
	app.get( "*", ( c, next ) => {
		const js = browserCode( c.req.path );
		if ( js === null ) return next();
		return c.body( js, 200, {
			"content-type": "text/javascript; charset=utf-8",
			"cache-control": "no-cache",
		} );
	} );

	// błąd przy rysowaniu strony: w trybie dev strona błędu z adresem, poza nim zwykłe 500 (jak domyślnie w Hono)
	app.onError( ( error, c ) => {
		console.error( error );
		return isDevMode() ? c.html( errorPage( error, headScript, c.req.path ), 500 ) : c.text( "Internal Server Error", 500 );
	} );

	// --- pliki projektu z web/assets/ ---
	app.get( "*", serveAssets( inProject( "web/assets/" ) ) );

	return [ ( request ) => app.fetch( request ), pageAddresses ];
}
