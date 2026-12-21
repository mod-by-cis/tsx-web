/**
 * @project-metadata
 * @path ./mod.ts
 * @module mod
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * TSX-WEB — framework do tworzenia stron internetowych w HTML, CSS, TypeScript i Preact, bez etapu budowania.
 *
 * Nowy projekt: `deno run -A --reload jsr:@cis/tsx-web init nazwa-projektu`
 *
 * Plik startowy projektu:
 *
 * ```ts
 * import { start } from "@cis/tsx-web";
 * import hljs from "highlight.js/lib/common";
 * import katex from "katex";
 * import * as preact from "preact";
 * import { renderToString } from "preact-render-to-string";
 *
 * export default await start( import.meta.url, { preact, renderToString, hljs, katex } );
 * ```
 *
 * Dokumentacja: {@link https://github.com/mod-by-cis/tsx-web/wiki | wiki tsx-web} — po polsku i po angielsku.
 * Jak zacząć: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nowy-projekt | Nowy projekt} (PL),
 * {@link https://github.com/mod-by-cis/tsx-web/wiki/New-project | New project} (EN).
 *
 * @module
 */
import {
	DOCTOR_ARG,
	exit,
	exportPages,
	getArgs,
	onOpen,
	pickFreePort,
	printRoutes,
	RELOAD,
	RELOAD_SCRIPT,
	RELOAD_STREAM_PATH,
	reloadStream,
	ROUTES_ARG,
	runCli,
	runSiteChecks,
	type ServerAddress,
} from "./cli/deno-old/runtime.ts";
import { registerParts } from "./core/page/parts.ts";
import { createEngine, type Engine, loadPages, type Provided } from "./core/server/start.tsx";
import { isDevMode, setDevMode } from "./core/server/mode.ts";
import { errorPage } from "./core/page/error-page.ts";
import { ELEMENTS } from "./elements/parts.ts";

export type { Provided } from "./core/server/start.tsx";
export type { AnyFunction, ProvidedPreact } from "./core/preact/bridge.ts";
export type { ComponentChild, ComponentChildren, Context, FunctionComponent, VNode } from "./core/preact/types.ts";
export type { ProvidedHljs, ProvidedKatex } from "./core/pipes/libraries.ts";

/** Serwer strony: domyślny eksport pliku startowego, dla `deno serve`. */
export interface Server {
	/** odpowiedź na żądanie przeglądarki */
	readonly fetch: ( request: Request ) => Response | Promise<Response>;
	/** wywoływane przez `deno serve` po otwarciu portu */
	readonly onListen: ( address: ServerAddress ) => void;
}

/**
 * Uruchamia stronę projektu. Tu spotykają się silnik (core/), polecenia (cli/) i elementy (elements/);
 * sam silnik o dwóch ostatnich nie wie.
 *
 *   deno serve -A start.ts         → serwer
 *   deno run -A start.ts ghpages   → eksport statyczny do dist/ (cli/export.ts)
 *   deno run -A start.ts routes    → mapa stron w terminalu (cli/routes.ts)
 *   deno run -A start.ts doctor    → kroki 3–6 polecenia doctor (cli/doctor/)
 */
export async function start(
	startFile: string,
	provided: Provided,
): Promise<Server> {
	const args = getArgs();
	registerParts( ELEMENTS );
	if ( args[0] === DOCTOR_ARG ) await runSiteChecks( startFile, provided, args.slice( 1 ) );
	if ( args[0] === ROUTES_ARG ) {
		const [ [ , defaultTitle ], , , , , , routes ] = await loadPages(
			startFile,
			provided,
		);
		printRoutes( routes, defaultTitle );
		exit( 0 );
	}
	// tryb dev tylko dla serwera z `deno task dev`; eksport i polecenia zawsze ściśle (core/server/mode.ts)
	setDevMode( RELOAD && args[0] !== "ghpages" );
	let engine: Engine;
	try {
		engine = await createEngine(
			startFile,
			provided,
			RELOAD ? RELOAD_SCRIPT : undefined,
		);
	} catch ( error ) {
		if ( !isDevMode() ) throw error;
		// dev: serwer zostaje włączony i na każdy adres pokazuje błąd; po poprawce --watch go restartuje, a strona przeładowuje się sama
		console.error( error );
		const html = errorPage( error, RELOAD_SCRIPT );
		engine = [
			() =>
				new Response( html, {
					status: 500,
					headers: { "content-type": "text/html; charset=utf-8" },
				} ),
			[],
		];
	}
	const [ answer, addresses ] = engine;
	if ( args[0] === "ghpages" ) {
		await exportPages(
			( path ) => answer( new Request( new URL( path, "http://localhost" ) ) ),
			addresses,
		);
		exit( 0 );
	}
	if ( RELOAD ) pickFreePort();
	return {
		fetch: ( request ) => RELOAD && new URL( request.url ).pathname === RELOAD_STREAM_PATH ? reloadStream() : answer( request ),
		onListen: onOpen,
	};
}

if ( import.meta.main ) {
	await runCli();
}
