// @project-metadata
// Path: cli/command.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { init } from "./init/init.ts";
import { formatBilingual } from "./bilingual.ts";
import { printOutdated } from "./outdated.ts";
import { wypiszProcesy, zatrzymaj } from "./servers/commands.ts";

/** Polecenia z wiersza: `deno run -A jsr:@cis/tsx-web` i dalej `init [nazwa-projektu]`, `outdated [folder]`, `list` albo `stop <port|all>`. */
export async function polecenie( [ nazwa, ...reszta ]: readonly string[] ): Promise<void> {
	if ( nazwa === "list" && reszta.length === 0 ) return wypiszProcesy();
	if ( nazwa === "stop" && reszta.length <= 1 ) return await zatrzymaj( reszta[0] );
	if ( nazwa === "outdated" && reszta.length <= 1 ) return await printOutdated( reszta[0] );
	if ( nazwa === "init" && reszta.length <= 1 ) return await init( reszta[0] );
	console.error( formatBilingual( [ "New project in a new folder:", "Nowy projekt w nowym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init project-name\n" );
	console.error( formatBilingual( [ "Add to the project in the current folder:", "Dodanie do projektu w bieżącym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init\n" );
	console.error( formatBilingual( [ "Libraries with newer versions:", "Biblioteki, które mają nowsze wersje:" ] ) );
	console.error( "    deno run -A jsr:@cis/tsx-web outdated [folder]\n" );
	console.error( formatBilingual( [ "List running tsx-web servers:", "Lista działających serwerów tsx-web:" ] ) );
	console.error( "    deno run -A jsr:@cis/tsx-web list\n" );
	console.error( formatBilingual( [ "Stop one server (by port) or all:", "Zatrzymanie jednego serwera (według portu) albo wszystkich:" ] ) );
	console.error( "    deno run -A jsr:@cis/tsx-web stop 8000" );
	console.error( "    deno run -A jsr:@cis/tsx-web stop all" );
	Deno.exit( 1 );
}
