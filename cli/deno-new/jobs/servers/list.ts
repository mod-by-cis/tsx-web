/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/servers/list.ts
 * @module cli/deno-new/cli/jobs/servers/list
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { printDryRun } from "../shared.ts";

export const runListServersJob: CommandHandler = async ( prepared ) => {
	if ( prepared.dryRun ) {
		printDryRun( "list", prepared, {} );
		return;
	}
	const base = Deno.env.get( "LOCALAPPDATA" );
	const dir = base ? `${base}/tsx-web/processes` : null;
	if ( !dir ) {
		console.log(
			"list: brak LOCALAPPDATA — nie można odczytać rejestru procesów.",
		);
		return;
	}
	const entries: string[] = [];
	try {
		for await ( const item of Deno.readDir( dir ) ) {
			if ( item.isFile && item.name.endsWith( ".json" ) ) entries.push( item.name.slice( 0, -5 ) );
		}
	} catch ( error ) {
		if ( !( error instanceof Deno.errors.NotFound ) ) throw error;
	}
	console.log(
		`list: wpisy procesów (${entries.length}): ${entries.join( ", " ) || "brak"}`,
	);
};
