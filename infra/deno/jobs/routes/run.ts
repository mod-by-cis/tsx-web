/**
 * @project-metadata
 * @path ./infra/deno/jobs/routes/run.ts
 * @module infra/deno/jobs/routes/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie routes: wypisuje mapę stron projektu.
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { ROUTES_ARG } from "../routes.ts";
import { cliArgs, printDryRun } from "../shared.ts";

export const runRoutesJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const args = cliArgs( prepared );
	if ( prepared.dryRun ) {
		printDryRun( "routes", prepared, { args } );
		return;
	}
	const hasConfig = ( await Deno.stat( "deno.json" ).catch( () => null ) )?.isFile
		|| ( await Deno.stat( "deno.jsonc" ).catch( () => null ) )?.isFile;
	const hasStart = ( await Deno.stat( "start.ts" ).catch( () => null ) )?.isFile;
	const missing = !hasConfig ? "deno.json / deno.jsonc" : hasStart ? null : "start.ts";
	if ( missing !== null ) {
		console.error(
			t(
				`No ${missing} here: run it in the project folder.`,
				`Nie ma tu ${missing}: uruchom w folderze projektu.`,
			),
		);
		Deno.exit( 1 );
	}
	const { code } = await new Deno.Command( Deno.execPath(), {
		args: [ "run", "-A", "start.ts", ROUTES_ARG, prepared.lang ],
		stdin: "null",
	} ).spawn().status;
	if ( code !== 0 ) Deno.exit( code );
};
