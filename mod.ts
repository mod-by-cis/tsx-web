// @project-metadata
// Path: mod.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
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
 * @module
 */
import { eksportujStrony } from "./cli/export.ts";
import { wybierzWolnyPort } from "./cli/dev/port.ts";
import { ADRES_STRUMIENIA, PRZELADUJ, SKRYPT, strumien } from "./cli/dev/reload.ts";
import { poOtwarciu } from "./cli/servers/sign-in.ts";
import { registerParts } from "./core/page/parts.ts";
import { createEngine, type Podane } from "./core/server/start.tsx";
import { WIDGETS } from "./widget/parts.ts";

export type { Podane } from "./core/server/start.tsx";
export type { PodanyPreact } from "./core/preact/bridge.ts";
export type { PodanyHljs, PodanyKatex } from "./core/pipes/libraries.ts";

/** Serwer strony: domyślny eksport pliku startowego, dla `deno serve`. */
export interface Serwer {
	readonly fetch: ( zadanie: Request ) => Response | Promise<Response>;
	/** wywoływane przez `deno serve` po otwarciu portu */
	readonly onListen: ( adres: Deno.Addr ) => void;
}

/**
 * Uruchamia stronę projektu. Tu spotykają się silnik (core/), polecenia (cli/) i widgety (widget/);
 * sam silnik o dwóch ostatnich nie wie.
 *
 *   deno serve -A start.ts         → serwer
 *   deno run -A start.ts ghpages   → eksport statyczny do dist/ (cli/export.ts)
 */
export async function start( plikStartowy: string, podane: Podane ): Promise<Serwer> {
	registerParts( WIDGETS );
	const [ answer, addresses ] = await createEngine( plikStartowy, podane, PRZELADUJ ? SKRYPT : undefined );
	if ( Deno.args[0] === "ghpages" ) {
		await eksportujStrony( ( sciezka ) => answer( new Request( new URL( sciezka, "http://localhost" ) ) ), addresses );
		Deno.exit( 0 );
	}
	if ( PRZELADUJ ) wybierzWolnyPort();
	return {
		fetch: ( zadanie ) => PRZELADUJ && new URL( zadanie.url ).pathname === ADRES_STRUMIENIA ? strumien() : answer( zadanie ),
		onListen: poOtwarciu,
	};
}

if ( import.meta.main ) {
	const { polecenie } = await import( "./cli/command.ts" );
	await polecenie( Deno.args );
	// koniec wprost: na Windows po `list` proces sam się nie kończył, choć wszystko było już wypisane
	Deno.exit( 0 );
}
