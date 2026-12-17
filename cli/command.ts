// @project-metadata
// Path: cli/command.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { init } from "./init.ts";
import { wDwochJezykach } from "../core/common/messages.ts";
import { wypiszProcesy, zatrzymaj } from "./processes.ts";

/** Polecenia z wiersza: `deno run -A jsr:@cis/tsx-web` i dalej `init [nazwa-projektu]`, `list` albo `stop <port|all>`. */
export async function polecenie( [ nazwa, ...reszta ]: readonly string[] ): Promise<void> {
	if ( nazwa === "list" && reszta.length === 0 ) return wypiszProcesy();
	if ( nazwa === "stop" && reszta.length <= 1 ) return await zatrzymaj( reszta[0] );
	if ( nazwa === "init" && reszta.length <= 1 ) return await init( reszta[0] );
	console.error( wDwochJezykach( [ "New project in a new folder:", "Nowy projekt w nowym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init project-name\n" );
	console.error( wDwochJezykach( [ "Add to the project in the current folder:", "Dodanie do projektu w bieżącym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init\n" );
	console.error( wDwochJezykach( [ "List running tsx-web servers:", "Lista działających serwerów tsx-web:" ] ) );
	console.error( "    deno run -A jsr:@cis/tsx-web list\n" );
	console.error( wDwochJezykach( [ "Stop one server (by port) or all:", "Zatrzymanie jednego serwera (według portu) albo wszystkich:" ] ) );
	console.error( "    deno run -A jsr:@cis/tsx-web stop 8000" );
	console.error( "    deno run -A jsr:@cis/tsx-web stop all" );
	Deno.exit( 1 );
}
