/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/routes/run.ts
 * @module cli/deno-new/cli/jobs/routes/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runRoutesJob: CommandHandler = async ( prepared ) => {
	const args = cliArgs( prepared );
	if ( prepared.dryRun ) {
		printDryRun( "routes", prepared, { args } );
		return;
	}
	const hasConfig = ( await Deno.stat( "deno.json" ).catch( () => null ) )?.isFile
		|| ( await Deno.stat( "deno.jsonc" ).catch( () => null ) )?.isFile;
	const hasStart = ( await Deno.stat( "start.ts" ).catch( () => null ) )?.isFile;
	if ( !hasConfig || !hasStart ) {
		throw new Error(
			"routes: uruchom w katalogu projektu z deno.json/deno.jsonc oraz start.ts.",
		);
	}
	const proc = new Deno.Command( Deno.execPath(), {
		args: [ "run", "-A", "start.ts", "routes", ...args ],
		stdin: "null",
	} );
	const { code } = await proc.spawn().status;
	if ( code !== 0 ) throw new Error( `routes: proces zakończył się kodem ${code}.` );
};
