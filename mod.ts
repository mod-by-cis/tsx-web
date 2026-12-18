// @project-metadata
// Path: mod.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * TSX-WEB — framework do tworzenia stron internetowych w HTML, CSS, TypeScript i Preact, bez etapu budowania.
 *
 * Nowy projekt: `deno run -A --reload jsr:@cis/tsx-web init name-projektu`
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
 * @module
 */
import { exportPages } from "./cli/export.ts";
import { pickFreePort } from "./cli/dev/port.ts";
import { RELOAD, RELOAD_SCRIPT, RELOAD_STREAM_PATH, reloadStream } from "./cli/dev/reload.ts";
import { onOpen } from "./cli/servers/sign-in.ts";
import { registerParts } from "./core/page/parts.ts";
import { createEngine, type Provided } from "./core/server/start.tsx";
import { ELEMENTS } from "./elements/parts.ts";

export type { Provided } from "./core/server/start.tsx";
export type { ProvidedPreact } from "./core/preact/bridge.ts";
export type { ProvidedHljs, ProvidedKatex } from "./core/pipes/libraries.ts";

/** Serwer strony: domyślny eksport pliku startowego, dla `deno serve`. */
export interface Server {
	readonly fetch: ( request: Request ) => Response | Promise<Response>;
	/** wywoływane przez `deno serve` po otwarciu portu */
	readonly onListen: ( address: Deno.Addr ) => void;
}

/**
 * Uruchamia stronę projektu. Tu spotykają się silnik (core/), polecenia (cli/) i elementy (elements/);
 * sam silnik o dwóch ostatnich nie wie.
 *
 *   deno serve -A start.ts         → serwer
 *   deno run -A start.ts ghpages   → eksport statyczny do dist/ (cli/export.ts)
 */
export async function start( startFile: string, provided: Provided ): Promise<Server> {
	registerParts( ELEMENTS );
	const [ answer, addresses ] = await createEngine( startFile, provided, RELOAD ? RELOAD_SCRIPT : undefined );
	if ( Deno.args[0] === "ghpages" ) {
		await exportPages( ( path ) => answer( new Request( new URL( path, "http://localhost" ) ) ), addresses );
		Deno.exit( 0 );
	}
	if ( RELOAD ) pickFreePort();
	return {
		fetch: ( request ) => RELOAD && new URL( request.url ).pathname === RELOAD_STREAM_PATH ? reloadStream() : answer( request ),
		onListen: onOpen,
	};
}

if ( import.meta.main ) {
	const { runCommand } = await import( "./cli/command.ts" );
	await runCommand( Deno.args );
	// koniec wprost: na Windows po `list` proces sam się nie kończył, choć wszystko było już wypisane
	Deno.exit( 0 );
}
