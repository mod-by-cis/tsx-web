/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/libs/run.ts
 * @module cli/deno-new/cli/jobs/libs/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { cliArgs, printDryRun, stringOption } from "../shared.ts";

export const runLibsJob: CommandHandler = async ( prepared ) => {
	const filter = stringOption( prepared, "target" ) ?? cliArgs( prepared )[0];
	if ( prepared.dryRun ) {
		printDryRun( "libs", prepared, { filter: filter ?? null } );
		return;
	}
	const { LIBRARIES } = await import( "../../../../../mapping/all.ts" );
	const { REMAP } = await import( "../../../../../mapping/import-lines.ts" );
	const needle = filter?.toLowerCase();
	let count = 0;
	for ( const [ packages, , entries ] of LIBRARIES ) {
		const matches = entries.filter(
			( [ spec, desc ] ) =>
				!needle
				|| spec.toLowerCase().includes( needle )
				|| desc.toLowerCase().includes( needle ),
		);
		if ( matches.length === 0 ) continue;
		count += matches.length;
		console.log( packages.map( ( [ name, ver ] ) => `${name}@${ver}` ).join( ", " ) );
		for ( const [ spec, desc, use ] of matches ) {
			console.log( `  [${use}] ${REMAP}${spec} — ${desc}` );
		}
	}
	if ( count === 0 ) console.log( `libs: brak dopasowań dla "${filter}".` );
};
