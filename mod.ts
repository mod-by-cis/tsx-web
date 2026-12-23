/**
 * @project-metadata
 * @path ./mod.ts
 * @module mod
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description TSX-WEB — framework do tworzenia stron internetowych w HTML, CSS, TypeScript i Preact, bez etapu budowania.
 */

import {
	denoFs,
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
} from "./infra/deno/runtime.ts";
import { registerParts } from "./core/page/parts.ts";
import { provideFs } from "./core/paths/fs.ts";
import { createEngine, type Engine, loadPages, type Provided } from "./core/server/start.tsx";
import { isDevMode, setDevMode } from "./core/server/mode.ts";
import { errorPage } from "./core/page/error-page.ts";
import { ELEMENTS } from "./elements/parts.ts";
import { CONTROLS } from "./controls/parts.ts";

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
 * Uruchamia stronę projektu. Tu spotykają się silnik (core/), polecenia (infra/deno/) i elementy (elements/).
 */
export async function start(
	startFile: string,
	provided: Provided,
): Promise<Server> {
	const args = getArgs();
	provideFs( denoFs );
	registerParts( ELEMENTS );
	registerParts( CONTROLS );
	if ( args[0] === DOCTOR_ARG ) await runSiteChecks( startFile, provided, args.slice( 1 ) );
	if ( args[0] === ROUTES_ARG ) {
		const [ [ , defaultTitle ], , , , , , routes ] = await loadPages(
			startFile,
			provided,
		);
		printRoutes( routes, defaultTitle, args[1] );
		exit( 0 );
	}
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
