// @project-metadata
// Path: core/engine/server-process.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { wDwochJezykach } from "../common/messages.ts";
import { zapiszProces } from "../common/processes.ts";
import { projekt } from "./paths-project.ts";
import { PRZELADUJ } from "./server-reload.ts";

/** Po otwarciu portu: wypisuje adres strony i wpisuje serwer do spisu dla poleceń `list` i `stop`. */
export function poOtwarciu( adres: Deno.Addr ): void {
	if ( adres.transport !== "tcp" ) return;
	const host = adres.hostname === "0.0.0.0" || adres.hostname === "::" ? "localhost" : adres.hostname;
	console.log( `\n    http://${host}:${adres.port}/\n` );
	// spis to wygoda: gdy nie da się go zapisać (np. brak uprawnień), serwer działa dalej
	try {
		zapiszProces( { pid: Deno.pid, port: adres.port, testy: PRZELADUJ, projekt: sciezka( projekt() ) } );
	} catch ( blad ) {
		const powod = blad instanceof Error ? blad.message : String( blad );
		console.warn( wDwochJezykach( [ `This server will not appear in "list": ${powod}`, `Tego serwera nie będzie w „list”: ${powod}` ] ) );
	}
}

/** Adres file: folderu → zwykła ścieżka systemu. */
function sciezka( url: string ): string {
	const unix = decodeURIComponent( new URL( url ).pathname ).replace( /\/$/, "" );
	return Deno.build.os === "windows" ? unix.slice( 1 ).replaceAll( "/", "\\" ) : unix;
}
