/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/fix-types/run.ts
 * @module cli/deno-new/cli/jobs/fix-types/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */
import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runFixTypesJob: CommandHandler = async ( prepared ) => {
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "fix-types", prepared, { folder } );
		return;
	}
	await Deno.mkdir( `${folder}/types`, { recursive: true } );
	console.log(
		`fix-types: katalog ${folder}/types jest gotowy do synchronizacji deklaracji.`,
	);
};
