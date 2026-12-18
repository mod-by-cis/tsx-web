// @project-metadata
// Path: core/server/start.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { type Context, Hono } from "@hono/hono";
import { Error404PageNotFound } from "../routes/not-found.tsx";
import { readConfig } from "../config/project.ts";
import { buildSiteGuide, type RoutesGuide } from "../routes/guidebar.tsx";
import { importMap, katexStylesheet, readDenoConfig } from "../config/importmap.ts";
import { type ProvidedHljs, type ProvidedKatex, provideHljs, provideKatex } from "../pipes/libraries.ts";
import { PageShell } from "../page/shell.tsx";
import { h, type ProvidedPreact, providePreact } from "../preact/bridge.ts";
import { inProject, setProject } from "../paths/project.ts";
import { serveAssets } from "./assets.ts";
import { ASSETS, HYDRATION_FILE, orphanCss, pageStyles, shellCss, usedModules } from "../page/styles.ts";
import { findLayouts } from "../routes/layouts.ts";
import { checkStateScope } from "../routes/state-scope.ts";
import { prepareBrowserModules } from "../loader/partial-hydration-modules.ts";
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

/**
 * Moduł strony: domyślny eksport to komponent; opcjonalny `export const title = "…"` to <title>,
 * a opcjonalny `export const guide = RoutesGuide( { pos, name?, tag? } )` — jej miejsce w nawigacji (core/routes/guidebar.tsx).
 */
interface PageModule {
	readonly default: FunctionComponent;
	readonly title?: string;
	readonly guide?: RoutesGuide;
}

/** Moduł ramy (_layout.tsx): domyślny eksport to komponent, który dostaje stronę jako `children`. */
interface LayoutModule {
	readonly default: FunctionComponent<{ children?: ComponentChildren }>;
}

/** [adres, plik] każdego index.tsx w katalogu i podkatalogach; folder zaczynający się od „_” nie jest adresem. */
async function* findPages( directory: URL, address: string ): AsyncGenerator<readonly [ address: string, file: URL ]> {
	for await ( const entry of Deno.readDir( directory ) ) {
		if ( entry.isFile && entry.name === "index.tsx" ) yield [ address === "" ? "/" : address, new URL( "index.tsx", directory ) ];
		else if ( entry.isDirectory && !entry.name.startsWith( "_" ) ) yield* findPages( new URL( `${encodeURIComponent( entry.name )}/`, directory ), `${address}/${entry.name}` );
	}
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
export async function createEngine( startFile: string, { preact, renderToString, hljs, katex }: Provided, headScript?: string ): Promise<Engine> {
	// najpierw to, z czego korzystają moduły stron i części paczki
	setProject( startFile );
	providePreact( preact );
	provideHljs( hljs );
	provideKatex( katex );

	const { lang: language, title: defaultTitle, "browser-imports": browserImports, loader } = await readConfig();
	const [ denoConfigFile, denoImports ] = await readDenoConfig();

	const app = new Hono();

	const pageFiles = ( await Array.fromAsync( findPages( inProject( "web/routes/" ), "" ) ) ).toSorted( ( [ a ], [ b ] ) => a.localeCompare( b ) );
	// ramy i graf importów każdej strony: z grafów bierzemy ożywiane komponenty i sprawdzamy zasięg _state.ts
	const graphs = await Promise.all( pageFiles.map( async ( [ , file ] ) => {
		const layouts = await findLayouts( file );
		const used = await usedModules( [ file, ...layouts ] );
		checkStateScope( file, used );
		return [ layouts, used ] as const;
	} ) );
	const hydrated = [ ...new Set( graphs.flatMap( ( [ , used ] ) => used.filter( ( url ) => HYDRATION_FILE.test( url ) ) ) ) ].toSorted();
	for ( const url of hydrated ) {
		if ( url.startsWith( inProject( ASSETS ).href ) ) {
			throw new Error( `${url}: ożywiany komponent nie może leżeć w ${ASSETS} — serwer podaje stamtąd pliki bez zamiany na JavaScript` );
		}
	}
	const [ browserCode, withTec ] = await prepareBrowserModules( denoConfigFile, loader, hydrated );
	// ożywiany komponent z Tec potrzebuje highlight.js także w przeglądarce
	const browserImportMap = importMap( denoImports, withTec && !browserImports.includes( "highlight.js/" ) ? [ ...browserImports, "highlight.js/" ] : browserImports );

	// najpierw wszystkie moduły: nawigacja potrzebuje wpisów wszystkich stron, zanim przyjdzie pierwsze żądanie
	const loadedPages:
		(readonly [ address: string, file: URL, pageModule: PageModule, layouts: readonly (readonly [ file: URL, pageModule: LayoutModule ])[], used: readonly string[] ])[] = [];
	for ( const [ [ address, file ], [ layouts, used ] ] of pageFiles.map( ( s, i ) => [ s, graphs[i] ?? [ [], [] ] ] as const ) ) {
		const pageModule: PageModule = await import( `file://${file.host}${file.pathname}` );
		if ( typeof pageModule.default !== "function" ) throw new Error( `${file.pathname}: brak domyślnego eksportu komponentu strony` );
		const layoutModules: (readonly [ URL, LayoutModule ])[] = [];
		for ( const layout of layouts ) {
			const m: LayoutModule = await import( `file://${layout.host}${layout.pathname}` );
			if ( typeof m.default !== "function" ) throw new Error( `${layout.pathname}: brak domyślnego eksportu komponentu ramy` );
			layoutModules.push( [ layout, m ] );
		}
		loadedPages.push( [ address, file, pageModule, layoutModules, used ] );
	}
	const pageAddresses = pageFiles.map( ( [ address ] ) => address );
	const guide = buildSiteGuide(
		loadedPages.flatMap( ( [ address, file, { guide } ] ) => guide === undefined ? [] : [ [ address, guide, file.pathname ] as const ] ),
		pageAddresses,
	);

	/** HTML strony: szkielet, nawigacja (zaznacza gałąź `address`) i treść. */
	const page = ( title: string, body: VNode, css: string, address: string, katexCss?: string ) =>
		"<!DOCTYPE html>" + renderToString(
			<PageShell title={title} language={language} css={css} katexCss={katexCss} importMap={browserImportMap} guide={guide} address={address} headScript={headScript}>
				{body}
			</PageShell>,
		);

	for ( const [ address, file, pageModule, layouts, used ] of loadedPages ) {
		const { default: Page, title = defaultTitle } = pageModule;
		// CSS: baza + komponenty z grafu importów strony i jej ram + _layout.css ram + index.css obok index.tsx (core/page/styles.ts)
		const [ css, usedParts ] = await pageStyles( used, layouts.map( ( [ layout ] ) => new URL( "_layout.css", layout ) ), new URL( "index.css", file ) );
		const katexCss = usedParts.includes( "@cis/tsx-web/pipes/tex" ) ? katexStylesheet( denoImports ) : undefined;
		// strona w ramach: od wewnętrznej do zewnętrznej
		const content = () => layouts.reduceRight<VNode>( ( child, [ , { default: Layout } ] ) => <Layout>{child}</Layout>, <Page /> );
		const handler = ( c: Context ) => c.html( page( title, content(), css, address, katexCss ) );
		app.get( address, handler );
		if ( address !== "/" ) app.get( `${address}/`, handler );
	}

	console.log( `pages: ${pageAddresses.join( " " )}` );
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

	// --- pliki projektu z web/assets/ ---
	app.get( "*", serveAssets( inProject( "web/assets/" ) ) );

	return [ ( request ) => app.fetch( request ), pageAddresses ];
}
