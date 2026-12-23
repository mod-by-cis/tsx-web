/**
 * @project-metadata
 * @path ./infra/deno/jobs/remap/check.ts
 * @module infra/deno/jobs/remap/check
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie check-remap: sprawdza wiersze @cis/tsx-web/remap/ w deno.json(c) projektu.
 */

import { compareLibraries, formatLines } from "../../../../core/config/library-versions.ts";
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runCheckRemapJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "check-remap", prepared, { folder } );
		return;
	}
	const project = await projectDenoJson( folder );
	if ( project === null ) {
		console.error(
			t(
				`No deno.json / deno.jsonc in ${folder}`,
				`Nie ma deno.json ani deno.jsonc w ${folder}`,
			),
		);
		Deno.exit( 1 );
	}
	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	if ( missing.length === 0 && different.length === 0 ) {
		console.log(
			t(
				`${file}: matches the tsx-web list.`,
				`${file}: zgodny ze spisem tsx-web.`,
			),
		);
		return;
	}
	if ( missing.length > 0 ) {
		console.log(
			`${t( `Missing in ${file}:`, `Brakuje w ${file}:` )}\n${formatLines( missing )}\n`,
		);
	}
	if ( different.length > 0 ) {
		console.log(
			`${t( `Different address in ${file}; should be:`, `Inny adres w ${file}; powinno być:` )}\n${formatLines( different )}\n`,
		);
	}
	console.log(
		t(
			"To fix: deno run -A jsr:@cis/tsx-web fix-remap",
			"Poprawka: deno run -A jsr:@cis/tsx-web fix-remap",
		),
	);
	Deno.exit( 1 );
};
