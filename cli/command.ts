// @project-metadata
// Path: cli/command.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { init } from "./init.ts";
import { wDwochJezykach } from "./messages.ts";

/** Polecenie z wiersza: `deno run -A jsr:@cis/tsx-web init [nazwa-projektu]`. */
export async function polecenie( [ nazwa, ...reszta ]: readonly string[] ): Promise<void> {
	if ( nazwa === "init" && reszta.length <= 1 ) return await init( reszta[0] );
	console.error( wDwochJezykach( [ "New project in a new folder:", "Nowy projekt w nowym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init project-name\n" );
	console.error( wDwochJezykach( [ "Add to the project in the current folder:", "Dodanie do projektu w bieżącym folderze:" ] ) );
	console.error( "    deno run -A --reload jsr:@cis/tsx-web init" );
	Deno.exit( 1 );
}
