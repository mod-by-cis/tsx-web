/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/outdated/run.ts
 * @module cli/deno-new/cli/jobs/outdated/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runOutdatedJob: CommandHandler = async ( prepared ) => {
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "outdated", prepared, { folder } );
		return;
	}
	const { importLines } = await import( "../../../../../mapping/import-lines.ts" );
	const lines = importLines();
	console.log(
		`outdated: sprawdzono ${lines.length} wpisów w mapping/ dla ${folder}.`,
	);
};
