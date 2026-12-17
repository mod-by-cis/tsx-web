// @project-metadata
// Path: core/engine/server-start.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { type Context, Hono } from "@hono/hono";
import { Error404PageNotFound } from "./page-404.tsx";
import { konfiguracja } from "./config-project.ts";
import { eksportujStrony } from "./server-export.ts";
import { buildSiteGuide, type RoutesGuide } from "./page-guidebar.tsx";
import { arkuszKatex, importMap, konfiguracjaDeno } from "./config-importmap.ts";
import { podajHljs, podajKatex, type PodanyHljs, type PodanyKatex } from "./addons-libraries.ts";
import { PageShell } from "./page-shell.tsx";
import { h, podajPreact, type PodanyPreact } from "./preact-bridge.ts";
import { ustawProjekt, wProjekcie } from "./paths-project.ts";
import { wybierzWolnyPort } from "./server-port.ts";
import { poOtwarciu } from "./server-process.ts";
import { PRZELADUJ, strumien } from "./server-reload.ts";
import { serveAssets } from "./server-assets.ts";
import { cssPowloki, cssStrony, osieroconeCss } from "./page-styles.ts";
import { przygotujKlienta } from "./client-modules.ts";
import type { FunctionComponent, VNode } from "./preact-types.ts";

/** Biblioteki, które projekt podaje silnikowi (powód: core/engine/preact-bridge.ts). */
export interface Podane {
	/** `import * as preact from "preact"` */
	readonly preact: PodanyPreact;
	/** `import { renderToString } from "preact-render-to-string"` */
	// deno-lint-ignore no-explicit-any
	readonly renderToString: ( wezel: any ) => string;
	/** `import hljs from "highlight.js/lib/common"` — potrzebne, gdy strona używa Tec z kolorami */
	readonly hljs?: PodanyHljs;
	/** `import katex from "katex"` — potrzebne, gdy strona używa Tex */
	readonly katex?: PodanyKatex;
}

/** Serwer strony: domyślny eksport pliku startowego, dla `deno serve`. */
export interface Serwer {
	readonly fetch: ( zadanie: Request ) => Response | Promise<Response>;
	/** wywoływane przez `deno serve` po otwarciu portu */
	readonly onListen: ( adres: Deno.Addr ) => void;
}

/**
 * Moduł strony: domyślny eksport to komponent; opcjonalny `export const tytul = "…"` to <title>,
 * a opcjonalny `export const guide = RoutesGuide( { pos, name?, tag? } )` — jej miejsce w nawigacji (core/engine/page-guidebar.tsx).
 */
interface ModulStrony {
	readonly default: FunctionComponent;
	readonly tytul?: string;
	readonly guide?: RoutesGuide;
}

/** [adres, plik] każdego index.tsx w katalogu i podkatalogach. */
async function* znajdzStrony( katalog: URL, adres: string ): AsyncGenerator<readonly [ adres: string, plik: URL ]> {
	for await ( const wpis of Deno.readDir( katalog ) ) {
		if ( wpis.isFile && wpis.name === "index.tsx" ) yield [ adres === "" ? "/" : adres, new URL( "index.tsx", katalog ) ];
		else if ( wpis.isDirectory ) yield* znajdzStrony( new URL( `${encodeURIComponent( wpis.name )}/`, katalog ), `${adres}/${wpis.name}` );
	}
}

/**
 * Uruchamia silnik dla projektu. Plik startowy projektu:
 *
 *   export default await start( import.meta.url, { preact, renderToString } );
 *
 *   deno serve -A start.ts         → serwer
 *   deno run -A start.ts ghpages   → eksport statyczny do dist/ (core/engine/server-export.ts)
 *
 * Strony to pliki site/routes/**\/index.tsx, a ich katalog to adres:
 *   site/routes/index.tsx                  → /
 *   site/routes/dokumentacja/index.tsx     → /dokumentacja   (i /dokumentacja/)
 *   site/routes/a/b/index.tsx              → /a/b
 * Nowy katalog z index.tsx = nowa strona; serwer skanuje przy starcie (--watch=site/ restartuje go po zmianie).
 */
export async function start( plikStartowy: string, { preact, renderToString, hljs, katex }: Podane ): Promise<Serwer> {
	// najpierw to, z czego korzystają moduły stron i dodatki paczki
	ustawProjekt( plikStartowy );
	podajPreact( preact );
	podajHljs( hljs );
	podajKatex( katex );

	const { jezyk, tytul: domyslnyTytul, przegladarka, loader } = await konfiguracja();
	const [ plikDeno, importy ] = await konfiguracjaDeno();
	const [ kodPrzegladarki, zTec ] = await przygotujKlienta( plikDeno, loader );
	// wyspa z Tec potrzebuje highlight.js także w przeglądarce
	const mapa = importMap( importy, zTec && !przegladarka.includes( "highlight.js/" ) ? [ ...przegladarka, "highlight.js/" ] : przegladarka );

	const app = new Hono();
	if ( PRZELADUJ ) app.get( "/__przeladuj", strumien );

	const strony = ( await Array.fromAsync( znajdzStrony( wProjekcie( "site/routes/" ), "" ) ) ).toSorted( ( [ a ], [ b ] ) => a.localeCompare( b ) );
	// najpierw wszystkie moduły: nawigacja potrzebuje wpisów wszystkich stron, zanim przyjdzie pierwsze żądanie
	const moduly: (readonly [ adres: string, plik: URL, modul: ModulStrony ])[] = [];
	for ( const [ adres, plik ] of strony ) {
		const modul: ModulStrony = await import( `file://${plik.host}${plik.pathname}` );
		if ( typeof modul.default !== "function" ) throw new Error( `${plik.pathname}: brak domyślnego eksportu komponentu strony` );
		moduly.push( [ adres, plik, modul ] );
	}
	const adresyStron = strony.map( ( [ adres ] ) => adres );
	const guide = buildSiteGuide(
		moduly.flatMap( ( [ adres, plik, { guide } ] ) => guide === undefined ? [] : [ [ adres, guide, plik.pathname ] as const ] ),
		adresyStron,
	);

	/** HTML strony: szkielet, nawigacja (zaznacza gałąź `adres`) i treść. */
	const page = ( title: string, body: VNode, css: string, adres: string, katexCss?: string ) =>
		"<!DOCTYPE html>" + renderToString(
			<PageShell title={title} jezyk={jezyk} css={css} katexCss={katexCss} importMap={mapa} guide={guide} adres={adres}>{body}</PageShell>,
		);

	for ( const [ adres, plik, modul ] of moduly ) {
		const { default: Strona, tytul = domyslnyTytul } = modul;
		// CSS: baza + komponenty z grafu importów tej strony + index.css obok index.tsx (core/engine/page-styles.ts)
		const [ css, dodatki ] = await cssStrony( plik, new URL( "index.css", plik ) );
		const katexCss = dodatki.includes( "@cis/tsx-web/tex" ) ? arkuszKatex( importy ) : undefined;
		const obsluga = ( c: Context ) => c.html( page( tytul, <Strona />, css, adres, katexCss ) );
		app.get( adres, obsluga );
		if ( adres !== "/" ) app.get( `${adres}/`, obsluga );
	}

	console.log( `pages: ${adresyStron.join( " " )}` );
	for ( const css of await osieroconeCss() ) console.warn( `${css}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę` );

	// --- 404: wszystko, czego nie obsłużyły strony, kod przeglądarki ani site/assets/ → mapa stron ---
	// strona 404 należy do silnika: ma tylko CSS powłoki
	const css404 = cssPowloki();
	app.notFound( ( c ) => c.html( page( "404 — nie ma takiej strony", <Error404PageNotFound adres={c.req.path} strony={adresyStron} />, css404, c.req.path ), 404 ) );

	// --- kod przeglądarki: moduł startowy, wyspy i to, co importują ---
	app.get( "*", ( c, next ) => {
		const js = kodPrzegladarki( c.req.path );
		if ( js === null ) return next();
		return c.body( js, 200, {
			"content-type": "text/javascript; charset=utf-8",
			"cache-control": "no-cache",
		} );
	} );

	// --- pliki projektu z site/assets/ ---
	app.get( "*", serveAssets( wProjekcie( "site/assets/" ) ) );

	if ( Deno.args[0] === "ghpages" ) {
		await eksportujStrony( ( sciezka ) => app.request( sciezka ), adresyStron );
		Deno.exit( 0 );
	}
	if ( PRZELADUJ ) wybierzWolnyPort();
	return { fetch: ( zadanie ) => app.fetch( zadanie ), onListen: poOtwarciu };
}
