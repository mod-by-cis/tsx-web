// @project-metadata
// Path: cli/command.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { init } from "./init.ts";

/** Polecenie z wiersza: `deno run -A jsr:@cis/tsx-web init [nazwa-projektu]`. */
export async function polecenie( [ nazwa, ...reszta ]: readonly string[] ): Promise<void> {
	if ( nazwa === "init" && reszta.length <= 1 ) return await init( reszta[0] );
	console.error( "Użycie:" );
	console.error( "  deno run -A --reload jsr:@cis/tsx-web init nazwa-projektu   → nowy projekt w nowym folderze" );
	console.error( "  deno run -A --reload jsr:@cis/tsx-web init                  → dodanie do projektu w bieżącym folderze" );
	Deno.exit( 1 );
}
