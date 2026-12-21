/**
 * @project-metadata
 * @path ./cli/deno-old/libs.ts
 * @module cli/deno-old/libs
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { LIBRARIES } from "../../mapping/all.ts";
import { REMAP } from "../../mapping/import-lines.ts";
import { formatBilingual } from "./bilingual.ts";

/**
 * `libs [słowo]` — spis bibliotek z kart w mapping/: co można zaimportować, z opisem, kto tego używa
 * i gotową linią importu z przedrostkiem @cis/tsx-web/remap/. Ze słowem pokazuje tylko punkty wejścia,
 * w których nazwie albo opisie ono występuje (wielkość liter bez znaczenia).
 */
export function printLibs( word?: string ): void {
	const wanted = word?.toLowerCase();
	let found = 0;
	for ( const [ packages, , entries ] of LIBRARIES ) {
		const shown = entries.filter(
			( [ specifier, description ] ) =>
				wanted === undefined
				|| specifier.toLowerCase().includes( wanted )
				|| description.toLowerCase().includes( wanted ),
		);
		if ( shown.length === 0 ) continue;
		found += shown.length;
		console.log(
			`\n${packages.map( ( [ name, version ] ) => `${name} ${version}` ).join( ", " )}\n`,
		);
		for ( const [ specifier, description, use ] of shown ) {
			console.log( `  ${use.padEnd( 9 )}  ${REMAP}${specifier}` );
			console.log( `             ${description}` );
			// arkusze i wzory z <…> nie są gotowymi importami
			if ( !specifier.endsWith( ".css" ) && !specifier.includes( "<" ) ) console.log( `             import { … } from "${REMAP}${specifier}";` );
			console.log();
		}
	}
	if ( found === 0 ) {
		console.log(
			formatBilingual( [
				`Nothing matches "${word}".`,
				`Nic nie pasuje do „${word}”.`,
			] ),
		);
	}
}
