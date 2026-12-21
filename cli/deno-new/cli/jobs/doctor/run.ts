/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/doctor/run.ts
 * @module cli/deno-new/cli/jobs/doctor/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runDoctorJob: CommandHandler = async ( prepared, ctx ) => {
	const args = cliArgs( prepared );
	if ( prepared.dryRun ) {
		printDryRun( "doctor", prepared, {
			args,
			commands: ctx.registry.getCommands().length,
		} );
		return;
	}
	const cwd = Deno.cwd();
	const hasDenoJson = await exists( `${cwd}/deno.json` );
	const hasDenoJsonc = await exists( `${cwd}/deno.jsonc` );
	const hasStart = await exists( `${cwd}/start.ts` );
	const hasConfig = await exists( `${cwd}/ConfigTSXWEB.toml` );
	console.table( [
		{ check: "deno.json", ok: hasDenoJson },
		{ check: "deno.jsonc", ok: hasDenoJsonc },
		{ check: "start.ts", ok: hasStart },
		{ check: "ConfigTSXWEB.toml", ok: hasConfig },
	] );
	if ( !( hasDenoJson || hasDenoJsonc ) || !hasStart ) {
		throw new Error(
			`doctor: brak wymaganych plików projektu w ${cwd} (args=${JSON.stringify( args )})`,
		);
	}
};

async function exists( path: string ): Promise<boolean> {
	return ( await Deno.stat( path ).catch( () => null ) )?.isFile === true;
}
