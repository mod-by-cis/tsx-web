/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/remap/check.ts
 * @module cli/deno-new/cli/jobs/remap/check
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runCheckRemapJob: CommandHandler = async ( prepared ) => {
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "check-remap", prepared, { folder } );
		return;
	}
	const configPath = await findDenoConfig( folder );
	if ( !configPath ) {
		throw new Error( `check-remap: brak deno.json ani deno.jsonc w ${folder}` );
	}
	const { compareLibraries } = await import( "../../../../../core/config/library-versions.ts" );
	const { parse } = await import( "@std/jsonc" );
	const data = ( parse( await Deno.readTextFile( configPath ) ) ?? {} ) as {
		imports?: Record<string, string>;
	};
	const [ missing, different ] = compareLibraries( data.imports ?? {} );
	console.log(
		`check-remap (${configPath}): missing=${missing.length}, different=${different.length}`,
	);
	if ( missing.length > 0 || different.length > 0 ) {
		throw new Error( "check-remap: wykryto rozjazdy w importach." );
	}
};

async function findDenoConfig( folder: string ): Promise<string | null> {
	for ( const name of [ "deno.json", "deno.jsonc" ] ) {
		const full = `${folder}/${name}`;
		if ( ( await Deno.stat( full ).catch( () => null ) )?.isFile ) return full;
	}
	return null;
}
