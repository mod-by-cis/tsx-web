/**
 * @project-metadata
 * @path ./cli/deno-new/jobs/doctor/run.ts
 * @module cli/deno-new/jobs/doctor/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { compareLibraries, formatLines } from "../../../../core/config/library-versions.ts";
import { CONFIG_FILE, readConfig } from "../../../../core/config/project.ts";
import { setProject } from "../../../../core/paths/project.ts";
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";
import { DOCTOR_ARG, FOUND_ERRORS } from "./report.ts";

export const runDoctorJob: CommandHandler = async ( prepared, ctx ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const args = cliArgs( prepared );
	if ( prepared.dryRun ) {
		printDryRun( "doctor", prepared, {
			args,
			commands: ctx.registry.getCommands().length,
		} );
		return;
	}

	let errors = 0;
	let warnings = 0;
	const logStep = (
		step: number,
		label: string,
		verdict: "ok" | "warn" | "error",
		details?: string,
	): void => {
		if ( verdict === "error" ) errors++;
		if ( verdict === "warn" ) warnings++;
		const tag = verdict === "ok" ? "ok" : verdict === "warn" ? t( "warn", "uwaga" ) : t( "error", "błąd" );
		console.log( `${tag.padEnd( 6 )} ${step}. ${label}` );
		if ( details !== undefined ) {
			console.log(
				details
					.split( "\n" )
					.map( ( line ) => `         ${line}` )
					.join( "\n" ),
			);
		}
	};
	const stopWithSummary = (): never => {
		console.log(
			t(
				"Further steps need the error above fixed.",
				"Dalsze kroki wymagają poprawy błędu wyżej.",
			),
		);
		console.log();
		console.log(
			t(
				`Errors: ${errors}, warnings: ${warnings}.`,
				`Błędy: ${errors}, uwagi: ${warnings}.`,
			),
		);
		Deno.exit( errors > 0 ? 1 : 0 );
	};

	const folder = Deno.cwd();
	const project = await projectDenoJson( folder );
	const hasStart = ( await Deno.stat( "start.ts" ).catch( () => null ) )?.isFile === true;
	if ( project === null || !hasStart ) {
		const missing = project === null ? "deno.json / deno.jsonc" : "start.ts";
		logStep(
			1,
			t( "Project files", "Pliki projektu" ),
			"error",
			t(
				`No ${missing} here: run it in the project folder.`,
				`Nie ma tu ${missing}: uruchom w folderze projektu.`,
			),
		);
		return stopWithSummary();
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
			logStep( 1, t( "Project files", "Pliki projektu" ), "ok" );
		} else {
			logStep(
				1,
				t( "Project files", "Pliki projektu" ),
				"warn",
				t(
					`No ${CONFIG_FILE}: default settings will be used.`,
					`Nie ma ${CONFIG_FILE}: silnik weźmie ustawienia domyślne.`,
				),
			);
		}
	} catch ( error ) {
		logStep(
			1,
			t( "Project files", "Pliki projektu" ),
			"error",
			( error as Error ).message,
		);
		return stopWithSummary();
	}

	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	const fix = t(
		"To fix: deno run -A jsr:@cis/tsx-web fix-remap",
		"Poprawka: deno run -A jsr:@cis/tsx-web fix-remap",
	);
	if ( different.length > 0 ) {
		logStep(
			2,
			t( "Libraries", "Biblioteki" ),
			"error",
			`${t( `Different address in ${file}; should be:`, `Inny adres w ${file}; powinno być:` )}\n${formatLines( different )}\n${fix}`,
		);
		return stopWithSummary();
	}
	if ( missing.length > 0 ) {
		logStep(
			2,
			t( "Libraries", "Biblioteki" ),
			"warn",
			`${t( `Missing in ${file}:`, `Brakuje w ${file}:` )}\n${formatLines( missing )}\n${fix}`,
		);
	} else {
		logStep( 2, t( "Libraries", "Biblioteki" ), "ok" );
	}

	const { code } = await new Deno.Command( Deno.execPath(), {
		args: [ "run", "-A", "start.ts", DOCTOR_ARG, `${errors}`, `${warnings}` ],
		stdin: "null",
	} ).spawn().status;
	if ( code === 0 ) Deno.exit( 0 );
	if ( code === FOUND_ERRORS ) Deno.exit( 1 );
	logStep(
		3,
		t( "Pages", "Strony" ),
		"error",
		t(
			"start.ts failed to load (see above).",
			"start.ts nie wczytał się (komunikat wyżej).",
		),
	);
	return stopWithSummary();
};
