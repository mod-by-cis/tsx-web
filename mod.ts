// @project-metadata
// Path: mod.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * tsx-web — silnik stron w TSX (Preact, Hono): strony z plików, wyspy, warstwy CSS, nawigacja (guidebar), eksport statyczny.
 *
 * Nowy projekt: `deno run -A --reload jsr:@cis/tsx-web init nazwa-projektu`
 *
 * Plik startowy projektu:
 *
 * ```ts
 * import { start } from "@cis/tsx-web";
 * import * as preact from "preact";
 * import { renderToString } from "preact-render-to-string";
 *
 * export default await start( import.meta.url, { preact, renderToString } );
 * ```
 *
 * @module
 */
export { type Podane, type Serwer, start } from "./core/engine/server-start.tsx";
export type { PodanyPreact } from "./core/engine/preact-bridge.ts";
export type { PodanyHljs, PodanyKatex } from "./core/engine/addons-libraries.ts";

if ( import.meta.main ) {
	const { polecenie } = await import( "./cli/command.ts" );
	await polecenie( Deno.args );
	// koniec wprost: na Windows po `list` proces sam się nie kończył, choć wszystko było już wypisane
	Deno.exit( 0 );
}
