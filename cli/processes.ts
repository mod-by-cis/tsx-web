// @project-metadata
// Path: cli/processes.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { lokalnaPaczka } from "./local-package.ts";
import { wDwochJezykach } from "../core/common/messages.ts";
import { dzialajaceProcesy, type Proces } from "../core/common/processes.ts";

/** `list` — działające serwery tsx-web. */
export function wypiszProcesy(): void {
	const procesy = dzialajaceProcesy();
	console.log( wDwochJezykach( [ `Running tsx-web servers: ${procesy.length}`, `Działające serwery tsx-web: ${procesy.length}` ] ) );
	for ( const proces of procesy ) console.log( opis( proces ) );
	if ( procesy.length === 0 ) return;
	console.log( `\n${wDwochJezykach( [ "To stop one server (by port) or all:", "Aby zatrzymać jeden serwer (według portu) albo wszystkie:" ] )}` );
	// pełne polecenie, gotowe do skopiowania w bieżącym folderze
	const paczka = lokalnaPaczka( Deno.cwd() );
	for ( const ktore of [ procesy[0]?.port, "all" ] ) console.log( `    deno run -A ${paczka === null ? "jsr:@cis/tsx-web" : `${paczka}/mod.ts`} stop ${ktore}` );
}

/** `stop <port>` albo `stop all`. Zatrzymuje tylko serwery ze spisu; sam `stop` niczego nie zatrzymuje, tylko je wypisuje. */
export async function zatrzymaj( ktore?: string ): Promise<void> {
	if ( ktore === undefined ) return wypiszProcesy();
	const wybrane = dzialajaceProcesy().filter( ( { port } ) => ktore === "all" || String( port ) === ktore );
	if ( wybrane.length === 0 ) {
		console.error( wDwochJezykach( [ `No running tsx-web server: ${ktore}`, `Nie ma działającego serwera tsx-web: ${ktore}` ] ) );
		Deno.exit( 1 );
	}
	// SIGKILL: po SIGTERM `--watch` zostaje przy życiu i wznawia serwer po zapisaniu pliku
	for ( const { pid } of wybrane ) Deno.kill( pid, "SIGKILL" );
	const zostaly = await pozostale( wybrane );
	for ( const proces of wybrane ) {
		const wynik = zostaly.has( proces.pid ) ? "! still running / nadal działa" : "- stopped / zatrzymano";
		console.log( `${wynik}${opis( proces )}` );
	}
	if ( zostaly.size > 0 ) Deno.exit( 1 );
}

/** PID-y, które działają mimo zatrzymania; czeka na koniec procesów najwyżej 2 sekundy. */
async function pozostale( wybrane: readonly Proces[] ): Promise<ReadonlySet<number>> {
	const pidy = new Set( wybrane.map( ( { pid } ) => pid ) );
	for ( let proba = 0;; proba++ ) {
		const zyja = new Set( dzialajaceProcesy().map( ( { pid } ) => pid ).filter( ( pid ) => pidy.has( pid ) ) );
		if ( zyja.size === 0 || proba === 20 ) return zyja;
		await new Promise( ( dalej ) => setTimeout( dalej, 100 ) );
	}
}

const opis = ( { pid, port, testy, projekt }: Proces ): string => `    ${port}  ${testy ? "testing / testy            " : "fixed address / stały adres"}  PID ${pid}  ${projekt}`;
