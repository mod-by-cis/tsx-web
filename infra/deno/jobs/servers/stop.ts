/**
 * @project-metadata
 * @path ./infra/deno/jobs/servers/stop.ts
 * @module infra/deno/jobs/servers/stop
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie stop: zatrzymuje wybrane serwery tsx-web ze spisu.
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { Lang, SubStop } from "../../config/config-reg.ts";
import { cliArgs, printDryRun, stringOption } from "../shared.ts";
import { runListServersJob } from "./list.ts";
import { runningServers, type ServerEntry } from "./register.ts";

async function remaining(
	selected: readonly ServerEntry[],
): Promise<ReadonlySet<number>> {
	const pids = new Set( selected.map( ( { pid } ) => pid ) );
	for ( let attempt = 0;; attempt++ ) {
		const alive = new Set(
			runningServers()
				.map( ( { pid } ) => pid )
				.filter( ( pid ) => pids.has( pid ) ),
		);
		if ( alive.size === 0 || attempt === 20 ) return alive;
		await new Promise( ( resolve ) => setTimeout( resolve, 100 ) );
	}
}

export const runStopServersJob: CommandHandler = async ( prepared, ctx ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const subcommand = stringOption( prepared, "subcommand" );
	const selector = subcommand === SubStop.All ? SubStop.All : ( stringOption( prepared, "target" ) ?? cliArgs( prepared )[0] );
	if ( !selector ) {
		if ( prepared.dryRun ) {
			printDryRun( "stop", prepared, { selector: null } );
			return;
		}
		return await runListServersJob( prepared, ctx );
	}
	if ( prepared.dryRun ) {
		printDryRun( "stop", prepared, { selector } );
		return;
	}
	const selected = runningServers().filter(
		( { port } ) => selector === SubStop.All || String( port ) === selector,
	);
	if ( selected.length === 0 ) {
		console.error(
			t(
				`No running tsx-web server: ${selector}`,
				`Nie ma działającego serwera tsx-web: ${selector}`,
			),
		);
		Deno.exit( 1 );
	}
	for ( const { pid } of selected ) Deno.kill( pid, "SIGKILL" );
	const left = await remaining( selected );
	for ( const server of selected ) {
		const mode = server.testing ? t( "testing      ", "testy        " ) : t( "fixed address", "stały adres  " );
		const result = left.has( server.pid ) ? t( "! still running", "! nadal działa " ) : t( "- stopped      ", "- zatrzymano   " );
		console.log(
			`${result}    ${server.port}  ${mode}  PID ${server.pid}  ${server.project}`,
		);
	}
	if ( left.size > 0 ) Deno.exit( 1 );
};
