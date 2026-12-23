/**
 * @project-metadata
 * @path ./infra/deno/jobs/servers/sign-in.ts
 * @module infra/deno/jobs/servers/sign-in
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Po otwarciu portu: adres strony na ekranie i wpis serwera do spisu.
 */

import { formatBilingual } from "../bilingual.ts";
import { registerServer } from "./register.ts";
import { projectRoot } from "../../../../core/paths/project.ts";
import { RELOAD } from "../dev/reload.ts";

/** Po otwarciu portu: wypisuje adres strony i wpisuje serwer do spisu dla poleceń `list` i `stop`. */
export function onOpen( address: Deno.Addr ): void {
	if ( address.transport !== "tcp" ) return;
	const host = address.hostname === "0.0.0.0" || address.hostname === "::" ? "localhost" : address.hostname;
	console.log( `\n    http://${host}:${address.port}/\n` );
	// spis to wygoda: gdy nie da się go zapisać (np. brak uprawnień), serwer działa dalej
	try {
		registerServer( {
			pid: Deno.pid,
			port: address.port,
			testing: RELOAD,
			project: path( projectRoot() ),
		} );
	} catch ( error ) {
		const reason = error instanceof Error ? error.message : String( error );
		console.warn(
			formatBilingual( [
				`This server will not appear in "list": ${reason}`,
				`Tego serwera nie będzie w „list”: ${reason}`,
			] ),
		);
	}
}

/** Adres file: folderu → zwykła ścieżka systemu. */
function path( url: string ): string {
	const unix = decodeURIComponent( new URL( url ).pathname ).replace( /\/$/, "" );
	return Deno.build.os === "windows" ? unix.slice( 1 ).replaceAll( "/", "\\" ) : unix;
}
