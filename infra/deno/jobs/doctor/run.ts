/**
 * @project-metadata
 * @path ./infra/deno/jobs/doctor/run.ts
 * @module infra/deno/jobs/doctor/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie doctor: sprawdza środowisko i projekt, kroki 1–2, potem uruchamia kroki strony.
 */

import { compareLibraries, formatLines } from "../../../../core/config/library-versions.ts";
import { CONFIG_FILE, readConfig } from "../../../../core/config/project.ts";
import { setProject } from "../../../../core/paths/project.ts";
import type { CommandHandler } from "../../config/config-run.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";
import { continueCounts, currentCounts, DOCTOR_ARG, finish, FOUND_ERRORS, pickText, report, stopped } from "./report.ts";

export const runDoctorJob: CommandHandler = async ( prepared, ctx ) => {
	const args = cliArgs( prepared );
	if ( prepared.dryRun ) {
		printDryRun( "doctor", prepared, {
			args,
			commands: ctx.registry.getCommands().length,
		} );
		return;
	}

	continueCounts( 0, 0, prepared.lang );

	const folder = Deno.cwd();
	const project = await projectDenoJson( folder );
	const hasStart = ( await Deno.stat( "start.ts" ).catch( () => null ) )?.isFile === true;
	if ( project === null || !hasStart ) {
		const missing = project === null ? "deno.json / deno.jsonc" : "start.ts";
		report(
			1,
			[ "Project files", "Pliki projektu" ],
			"error",
			pickText( [
				`No ${missing} here: run it in the project folder.`,
				`Nie ma tu ${missing}: uruchom w folderze projektu.`,
			] ),
		);
		stopped();
		return finish();
	}

	setProject(
		new URL(
			`file:///${folder.replaceAll( "\\", "/" ).replace( /^\//, "" )}/start.ts`,
		).href,
	);
	try {
		await readConfig();
		const hasConfig = ( await Deno.stat( CONFIG_FILE ).catch( () => null ) )?.isFile === true;
		if ( hasConfig ) {
			report( 1, [ "Project files", "Pliki projektu" ], "ok" );
		} else {
			report(
				1,
				[ "Project files", "Pliki projektu" ],
				"warn",
				pickText( [
					`No ${CONFIG_FILE}: default settings will be used.`,
					`Nie ma ${CONFIG_FILE}: silnik weźmie ustawienia domyślne.`,
				] ),
			);
		}
	} catch ( error ) {
		report(
			1,
			[ "Project files", "Pliki projektu" ],
			"error",
			( error as Error ).message,
		);
		stopped();
		return finish();
	}

	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	const fix = pickText( [
		"To fix: deno run -A jsr:@cis/tsx-web fix-remap",
		"Poprawka: deno run -A jsr:@cis/tsx-web fix-remap",
	] );
	if ( different.length > 0 ) {
		report(
			2,
			[ "Libraries", "Biblioteki" ],
			"error",
			`${pickText( [ `Different address in ${file}; should be:`, `Inny adres w ${file}; powinno być:` ] )}\n${formatLines( different )}\n${fix}`,
		);
		stopped();
		return finish();
	}
	if ( missing.length > 0 ) {
		report(
			2,
			[ "Libraries", "Biblioteki" ],
			"warn",
			`${pickText( [ `Missing in ${file}:`, `Brakuje w ${file}:` ] )}\n${formatLines( missing )}\n${fix}`,
		);
	} else {
		report( 2, [ "Libraries", "Biblioteki" ], "ok" );
	}

	const [ errors, warnings ] = currentCounts();
	const { code } = await new Deno.Command( Deno.execPath(), {
		args: [
			"run",
			"-A",
			"start.ts",
			DOCTOR_ARG,
			`${errors}`,
			`${warnings}`,
			prepared.lang,
		],
		stdin: "null",
	} ).spawn().status;
	if ( code === 0 ) Deno.exit( 0 );
	if ( code === FOUND_ERRORS ) Deno.exit( 1 );
	report(
		3,
		[ "Pages", "Strony" ],
		"error",
		pickText( [
			"start.ts failed to load (see above).",
			"start.ts nie wczytał się (komunikat wyżej).",
		] ),
	);
	stopped();
	return finish();
};
