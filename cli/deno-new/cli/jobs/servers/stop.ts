/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/servers/stop.ts
 * @module cli/deno-new/cli/jobs/servers/stop
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun, stringOption } from "../shared.ts";

export const runStopServersJob: CommandHandler = async ( prepared ) => {
	const selector = stringOption( prepared, "target" ) ?? cliArgs( prepared )[0];
	if ( !selector ) {
		throw new Error( "stop: podaj 'all' albo numer portu." );
	}
	if ( prepared.dryRun ) {
		printDryRun( "stop", prepared, { selector } );
		return;
	}
	const base = Deno.env.get( "LOCALAPPDATA" );
	const dir = base ? `${base}/tsx-web/processes` : null;
	if ( !dir ) {
		throw new Error( "stop: brak LOCALAPPDATA." );
	}
	let stopped = 0;
	for await ( const item of Deno.readDir( dir ) ) {
		if ( !item.isFile || !item.name.endsWith( ".json" ) ) continue;
		const full = `${dir}/${item.name}`;
		const meta = JSON.parse( await Deno.readTextFile( full ) ) as {
			pid?: number;
			port?: number;
		};
		if ( selector === "all" || String( meta.port ) === selector ) {
			if ( typeof meta.pid === "number" ) {
				Deno.kill( meta.pid, "SIGKILL" );
				stopped++;
			}
		}
	}
	console.log( `stop: zatrzymano procesów=${stopped} (selector=${selector}).` );
};
