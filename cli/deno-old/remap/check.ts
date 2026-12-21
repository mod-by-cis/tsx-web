/**
 * @project-metadata
 * @path ./cli/deno-old/remap/check.ts
 * @module cli/deno-old/remap/check
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { compareLibraries, formatLines } from "../../../core/config/library-versions.ts";
import { formatBilingual } from "../bilingual.ts";
import { projectDenoJson } from "../init/init.ts";

/**
 * `check-remap [folder]` — porównuje deno.json projektu ze spisem tsx-web (mapping/), niczego nie zmienia.
 * Kończy się kodem 1, gdy czegoś brakuje albo adres jest inny, więc nadaje się też do skryptów.
 */
export async function checkRemap( folder: string = Deno.cwd() ): Promise<void> {
	const project = await projectDenoJson( folder );
	if ( project === null ) {
		console.error(
			formatBilingual( [
				`No deno.json / deno.jsonc in ${folder}`,
				`Nie ma deno.json ani deno.jsonc w ${folder}`,
			] ),
		);
		Deno.exit( 1 );
	}
	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	if ( missing.length === 0 && different.length === 0 ) {
		console.log(
			formatBilingual( [
				`${file}: matches the tsx-web list.`,
				`${file}: zgodny ze spisem tsx-web.`,
			] ),
		);
		return;
	}
	if ( missing.length > 0 ) {
		console.log(
			`${formatBilingual( [ `Missing in ${file}:`, `Brakuje w ${file}:` ] )}\n${formatLines( missing )}\n`,
		);
	}
	if ( different.length > 0 ) {
		console.log(
			`${formatBilingual( [ `Different address in ${file}; should be:`, `Inny adres w ${file}; powinno być:` ] )}\n${formatLines( different )}\n`,
		);
	}
	console.log(
		formatBilingual( [
			"To fix: deno run -A jsr:@cis/tsx-web fix-remap",
			"Poprawka: deno run -A jsr:@cis/tsx-web fix-remap",
		] ),
	);
	Deno.exit( 1 );
}
