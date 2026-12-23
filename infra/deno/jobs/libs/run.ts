/**
 * @project-metadata
 * @path ./infra/deno/jobs/libs/run.ts
 * @module infra/deno/jobs/libs/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie libs: wypisuje biblioteki ze spisu tsx-web (mapping/).
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { cliArgs, printDryRun, stringOption } from "../shared.ts";

export const runLibsJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const filter = stringOption( prepared, "target" ) ?? cliArgs( prepared )[0];
	if ( prepared.dryRun ) {
		printDryRun( "libs", prepared, { filter: filter ?? null } );
		return;
	}
	const { LIBRARIES } = await import( "../../../../mapping/all.ts" );
	const { REMAP } = await import( "../../../../mapping/import-lines.ts" );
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
		console.log(
			`\n${packages.map( ( [ name, ver ] ) => `${name} ${ver}` ).join( ", " )}\n`,
		);
		for ( const [ spec, desc, use ] of matches ) {
			console.log( `  ${use.padEnd( 9 )}  ${REMAP}${spec}` );
			console.log( `             ${desc}` );
			if ( !spec.endsWith( ".css" ) && !spec.includes( "<" ) ) {
				console.log( `             import { … } from "${REMAP}${spec}";` );
			}
			console.log();
		}
	}
	if ( count === 0 ) {
		console.log(
			t( `Nothing matches "${filter}".`, `Nic nie pasuje do „${filter}”.` ),
		);
	}
};
