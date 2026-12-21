/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/remap/fix.ts
 * @module cli/deno-new/cli/jobs/remap/fix
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runFixRemapJob: CommandHandler = async ( prepared ) => {
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "fix-remap", prepared, { folder } );
		return;
	}
	const configPath = `${folder}/deno.json`;
	const exists = ( await Deno.stat( configPath ).catch( () => null ) )?.isFile === true;
	if ( !exists ) {
		throw new Error(
			`fix-remap: wymagany plik ${configPath} (deno.jsonc nie jest modyfikowany).`,
		);
	}
	const { compareLibraries } = await import( "../../../../../core/config/library-versions.ts" );
	const raw = await Deno.readTextFile( configPath );
	const parsed = JSON.parse( raw ) as { imports?: Record<string, string> };
	const [ missing, different ] = compareLibraries( parsed.imports ?? {} );
	const updates = Object.fromEntries( [ ...different, ...missing ] );
	parsed.imports = { ...parsed.imports, ...updates };
	await Deno.writeTextFile(
		configPath,
		`${JSON.stringify( parsed, null, "\t" )}\n`,
	);
	console.log(
		`fix-remap: zaktualizowano ${Object.keys( updates ).length} wpisów w ${configPath}.`,
	);
};
