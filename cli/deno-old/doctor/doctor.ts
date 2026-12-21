/**
 * @project-metadata
 * @path ./cli/deno-old/doctor/doctor.ts
 * @module cli/deno-old/doctor/doctor
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { compareLibraries, formatLines } from "../../../core/config/library-versions.ts";
import { CONFIG_FILE, readConfig } from "../../../core/config/project.ts";
import { setProject } from "../../../core/paths/project.ts";
import { projectDenoJson } from "../init/init.ts";
import { currentCounts, DOCTOR_ARG, finish, FOUND_ERRORS, report, stopped } from "./report.ts";

/**
 * `doctor` — wszystkie sprawdzenia bez uruchamiania serwera. Kroki 1–2 robi ten proces, bo nie potrzebują
 * mapy importów projektu. Kroki 3–6 wczytują strony (6 tylko czyta pliki, ale wygodnie jest mieć wszystko w jednym procesie), więc robi je `deno run -A start.ts doctor <błędy> <uwagi>`
 * w folderze projektu (cli/doctor/site-checks.ts); on też wypisuje podsumowanie.
 *   1. deno.json, start.ts i ConfigTSXWEB.toml
 *   2. biblioteki w porównaniu ze spisem tsx-web (jak check-remap)
 *   3. strony, ramy, guide i zasięg _state.ts
 *   4. komponenty ożywiane: czy loader zamienia je na JavaScript
 *   5. osierocone pliki .css
 *   6. types/ w porównaniu z plikami typów paczki (jak fix-types)
 * Błąd w kroku, którego potrzebują następne, kończy sprawdzanie.
 */
export async function runDoctor(): Promise<void> {
	const folder = Deno.cwd();
	const project = await projectDenoJson( folder );
	const hasStart = ( await Deno.stat( "start.ts" ).catch( () => null ) )?.isFile === true;
	if ( project === null || !hasStart ) {
		report(
			1,
			[ "Project files", "Pliki projektu" ],
			"błąd",
			`Nie ma tu ${project === null ? "deno.json ani deno.jsonc" : "start.ts"}: uruchom w folderze projektu.`,
		);
		stopped();
		finish();
	}
	// adres file:// z ścieżki, także windowsowej (A:\…): ukośniki do przodu, URL koduje resztę
	setProject(
		new URL(
			`file:///${folder.replaceAll( "\\", "/" ).replace( /^\//, "" )}/start.ts`,
		).href,
	);
	try {
		await readConfig();
		const hasConfig = ( await Deno.stat( CONFIG_FILE ).catch( () => null ) )?.isFile === true;
		if ( hasConfig ) report( 1, [ "Project files", "Pliki projektu" ], "ok" );
		else {report(
				1,
				[ "Project files", "Pliki projektu" ],
				"uwaga",
				`Nie ma ${CONFIG_FILE}: silnik weźmie ustawienia domyślne.`,
			);}
	} catch ( error ) {
		report(
			1,
			[ "Project files", "Pliki projektu" ],
			"błąd",
			( error as Error ).message,
		);
		stopped();
		finish();
	}

	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	const fix = "Poprawka: deno run -A jsr:@cis/tsx-web fix-remap";
	if ( different.length > 0 ) {
		report(
			2,
			[ "Libraries", "Biblioteki" ],
			"błąd",
			`Inny adres w ${file}; powinno być:\n${formatLines( different )}\n${fix}`,
		);
		stopped();
		finish();
	}
	if ( missing.length > 0 ) {
		report(
			2,
			[ "Libraries", "Biblioteki" ],
			"uwaga",
			`Brakuje w ${file}:\n${formatLines( missing )}\n${fix}`,
		);
	} else report( 2, [ "Libraries", "Biblioteki" ], "ok" );

	const [ errors, warnings ] = currentCounts();
	const { code } = await new Deno.Command( Deno.execPath(), {
		args: [ "run", "-A", "start.ts", DOCTOR_ARG, `${errors}`, `${warnings}` ],
		stdin: "null",
	} ).spawn().status;
	if ( code === 0 ) Deno.exit( 0 );
	if ( code === FOUND_ERRORS ) Deno.exit( 1 );
	report(
		3,
		[ "Pages", "Strony" ],
		"błąd",
		"start.ts nie wczytał się (komunikat wyżej).",
	);
	stopped();
	finish();
}
