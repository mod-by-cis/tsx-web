/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/new/run.ts
 * @module cli/deno-new/cli/jobs/new/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { SubNew, SubNewFlag } from "../../config/config-reg.ts";
import { cliArgs, pickedFlags, printDryRun, stringOption } from "../shared.ts";

export const runNewJob: CommandHandler = async ( prepared ) => {
	const subcommand = stringOption( prepared, "subcommand" ) ?? SubNew.Page;
	const rawTarget = stringOption( prepared, "target" ) ?? cliArgs( prepared ).join( " " ).trim();
	const withCss = pickedFlags( prepared ).has( SubNewFlag.NoCss );

	if ( !rawTarget ) {
		throw new Error( `new: brak <path-name> dla podkomendy "${subcommand}".` );
	}
	if ( prepared.dryRun ) {
		printDryRun( "new", prepared, { subcommand, target: rawTarget, withCss } );
		return;
	}
	const clean = rawTarget.replaceAll( "\\", "/" ).replace( /^\/+|\/+$/g, "" );
	const kind = subcommand.split( " " )[0] ?? "page";
	const dest = kind === "page" || kind === "layout" || kind === "state" ? `web/routes/${clean}` : clean;
	await Deno.mkdir(
		dest.includes( "/" ) ? dest.slice( 0, dest.lastIndexOf( "/" ) ) : dest,
		{ recursive: true },
	);
	console.log(
		`new: gotowy katalog docelowy ${dest} (kind=${kind}, css=${withCss}).`,
	);
};
