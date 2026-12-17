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
import { konfiguracja } from "../config/project.ts";
import { buildSiteGuide, type RoutesGuide } from "../routes/guidebar.tsx";
import { arkuszKatex, importMap, konfiguracjaDeno } from "../config/importmap.ts";
import { podajHljs, podajKatex, type PodanyHljs, type PodanyKatex } from "../pipes/libraries.ts";
import { PageShell } from "../page/shell.tsx";
import { h, podajPreact, type PodanyPreact } from "../preact/bridge.ts";
import { ustawProjekt, wProjekcie } from "../paths/project.ts";
import { serveAssets } from "./assets.ts";
import { ASSETS, cssPowloki, cssStrony, osieroconeCss, PLIK_OZYWIANY, uzyteModuly } from "../page/styles.ts";
import { ramyStrony } from "../routes/layouts.ts";
import { sprawdzStan } from "../routes/state-scope.ts";
import { przygotujKlienta } from "../loader/partial-hydration-modules.ts";
import type { ComponentChildren, FunctionComponent, VNode } from "../preact/types.ts";

/** Biblioteki, które projekt podaje silnikowi (powód: core/preact/bridge.ts). */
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

/** Działający silnik: odpowiada na zapytania i zna adresy wszystkich stron. */
export type Engine = readonly [ answer: ( request: Request ) => Response | Promise<Response>, addresses: readonly string[] ];

/**
 * Moduł strony: domyślny eksport to komponent; opcjonalny `export const tytul = "…"` to <title>,
 * a opcjonalny `export const guide = RoutesGuide( { pos, name?, tag? } )` — jej miejsce w nawigacji (core/routes/guidebar.tsx).
 */
interface ModulStrony {
	readonly default: FunctionComponent;
	readonly tytul?: string;
	readonly guide?: RoutesGuide;
}

/** Moduł ramy (_layout.tsx): domyślny eksport to komponent, który dostaje stronę jako `children`. */
interface ModulRamy {
	readonly default: FunctionComponent<{ children?: ComponentChildren }>;
}

/** [adres, plik] każdego index.tsx w katalogu i podkatalogach; folder zaczynający się od „_” nie jest adresem. */
async function* znajdzStrony( katalog: URL, adres: string ): AsyncGenerator<readonly [ adres: string, plik: URL ]> {
	for await ( const wpis of Deno.readDir( katalog ) ) {
		if ( wpis.isFile && wpis.name === "index.tsx" ) yield [ adres === "" ? "/" : adres, new URL( "index.tsx", katalog ) ];
		else if ( wpis.isDirectory && !wpis.name.startsWith( "_" ) ) yield* znajdzStrony( new URL( `${encodeURIComponent( wpis.name )}/`, katalog ), `${adres}/${wpis.name}` );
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
export async function createEngine( plikStartowy: string, { preact, renderToString, hljs, katex }: Podane, headScript?: string ): Promise<Engine> {
	// najpierw to, z czego korzystają moduły stron i części paczki
	ustawProjekt( plikStartowy );
	podajPreact( preact );
	podajHljs( hljs );
	podajKatex( katex );

	const { lang: jezyk, title: domyslnyTytul, "browser-imports": przegladarka, loader } = await konfiguracja();
	const [ plikDeno, importy ] = await konfiguracjaDeno();

	const app = new Hono();

	const strony = ( await Array.fromAsync( znajdzStrony( wProjekcie( "web/routes/" ), "" ) ) ).toSorted( ( [ a ], [ b ] ) => a.localeCompare( b ) );
	// ramy i graf importów każdej strony: z grafów bierzemy ożywiane komponenty i sprawdzamy zasięg _state.ts
	const grafy = await Promise.all( strony.map( async ( [ , plik ] ) => {
		const ramy = await ramyStrony( plik );
		const uzyte = await uzyteModuly( [ plik, ...ramy ] );
		sprawdzStan( plik, uzyte );
		return [ ramy, uzyte ] as const;
	} ) );
	const ozywiane = [ ...new Set( grafy.flatMap( ( [ , uzyte ] ) => uzyte.filter( ( url ) => PLIK_OZYWIANY.test( url ) ) ) ) ].toSorted();
	for ( const url of ozywiane ) {
		if ( url.startsWith( wProjekcie( ASSETS ).href ) ) {
			throw new Error( `${url}: ożywiany komponent nie może leżeć w ${ASSETS} — serwer podaje stamtąd pliki bez zamiany na JavaScript` );
		}
	}
	const [ kodPrzegladarki, zTec ] = await przygotujKlienta( plikDeno, loader, ozywiane );
	// ożywiany komponent z Tec potrzebuje highlight.js także w przeglądarce
	const mapa = importMap( importy, zTec && !przegladarka.includes( "highlight.js/" ) ? [ ...przegladarka, "highlight.js/" ] : przegladarka );

	// najpierw wszystkie moduły: nawigacja potrzebuje wpisów wszystkich stron, zanim przyjdzie pierwsze żądanie
	const moduly: (readonly [ adres: string, plik: URL, modul: ModulStrony, ramy: readonly (readonly [ plik: URL, modul: ModulRamy ])[], uzyte: readonly string[] ])[] = [];
	for ( const [ [ adres, plik ], [ ramy, uzyte ] ] of strony.map( ( s, i ) => [ s, grafy[i] ?? [ [], [] ] ] as const ) ) {
		const modul: ModulStrony = await import( `file://${plik.host}${plik.pathname}` );
		if ( typeof modul.default !== "function" ) throw new Error( `${plik.pathname}: brak domyślnego eksportu komponentu strony` );
		const ramyModuly: (readonly [ URL, ModulRamy ])[] = [];
		for ( const rama of ramy ) {
			const m: ModulRamy = await import( `file://${rama.host}${rama.pathname}` );
			if ( typeof m.default !== "function" ) throw new Error( `${rama.pathname}: brak domyślnego eksportu komponentu ramy` );
			ramyModuly.push( [ rama, m ] );
		}
		moduly.push( [ adres, plik, modul, ramyModuly, uzyte ] );
	}
	const adresyStron = strony.map( ( [ adres ] ) => adres );
	const guide = buildSiteGuide(
		moduly.flatMap( ( [ adres, plik, { guide } ] ) => guide === undefined ? [] : [ [ adres, guide, plik.pathname ] as const ] ),
		adresyStron,
	);

	/** HTML strony: szkielet, nawigacja (zaznacza gałąź `adres`) i treść. */
	const page = ( title: string, body: VNode, css: string, adres: string, katexCss?: string ) =>
		"<!DOCTYPE html>" + renderToString(
			<PageShell title={title} jezyk={jezyk} css={css} katexCss={katexCss} importMap={mapa} guide={guide} adres={adres} headScript={headScript}>{body}</PageShell>,
		);

	for ( const [ adres, plik, modul, ramy, uzyte ] of moduly ) {
		const { default: Strona, tytul = domyslnyTytul } = modul;
		// CSS: baza + komponenty z grafu importów strony i jej ram + _layout.css ram + index.css obok index.tsx (core/page/styles.ts)
		const [ css, dodatki ] = await cssStrony( uzyte, ramy.map( ( [ rama ] ) => new URL( "_layout.css", rama ) ), new URL( "index.css", plik ) );
		const katexCss = dodatki.includes( "@cis/tsx-web/pipes/tex" ) ? arkuszKatex( importy ) : undefined;
		// strona w ramach: od wewnętrznej do zewnętrznej
		const tresc = () => ramy.reduceRight<VNode>( ( dziecko, [ , { default: Rama } ] ) => <Rama>{dziecko}</Rama>, <Strona /> );
		const obsluga = ( c: Context ) => c.html( page( tytul, tresc(), css, adres, katexCss ) );
		app.get( adres, obsluga );
		if ( adres !== "/" ) app.get( `${adres}/`, obsluga );
	}

	console.log( `pages: ${adresyStron.join( " " )}` );
	for ( const css of await osieroconeCss() ) console.warn( `${css}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę` );

	// --- 404: wszystko, czego nie obsłużyły strony, kod przeglądarki ani web/assets/ → mapa stron ---
	// strona 404 należy do silnika: ma tylko CSS powłoki
	const css404 = cssPowloki();
	app.notFound( ( c ) => c.html( page( "404 — nie ma takiej strony", <Error404PageNotFound adres={c.req.path} strony={adresyStron} />, css404, c.req.path ), 404 ) );

	// --- kod przeglądarki: moduł startowy, ożywiane komponenty i to, co importują ---
	app.get( "*", ( c, next ) => {
		const js = kodPrzegladarki( c.req.path );
		if ( js === null ) return next();
		return c.body( js, 200, {
			"content-type": "text/javascript; charset=utf-8",
			"cache-control": "no-cache",
		} );
	} );

	// --- pliki projektu z web/assets/ ---
	app.get( "*", serveAssets( wProjekcie( "web/assets/" ) ) );

	return [ ( request ) => app.fetch( request ), adresyStron ];
}
