/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/doctor/site-checks.ts
 * @module cli/deno-new/cli/jobs/doctor/site-checks
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { orphanCss } from "../../../../../core/page/styles.ts";
import { prepareBrowserModules } from "../../../../../core/loader/partial-hydration-modules.ts";
import { type LoadedSite, loadPages, type Provided } from "../../../../../core/server/start.tsx";
import { compareTypes } from "../fix-types/type-files.ts";
import { continueCounts, finish, FOUND_ERRORS, note, report, stopped } from "./report.ts";

/**
 * Kroki 3–6 polecenia `doctor` (cli/doctor/doctor.ts), wołane z mod.ts, gdy plik startowy dostał argument `doctor`.
 * `counts` to [błędy, uwagi] z kroków 1–2. Każdy krok łapie swój błąd, żeby zawsze było podsumowanie.
 */
export async function runSiteChecks(
	startFile: string,
	provided: Provided,
	[ errors = "0", warnings = "0" ]: readonly string[],
): Promise<never> {
	continueCounts( Number( errors ), Number( warnings ) );

	let site: LoadedSite | undefined;
	try {
		site = await loadPages( startFile, provided, false );
		report(
			3,
			[ "Pages", "Strony" ],
			"ok",
			`${site[4].length}: ${site[4].join( " " )}`,
		);
	} catch ( error ) {
		report( 3, [ "Pages", "Strony" ], "błąd", ( error as Error ).message );
	}

	if ( site === undefined ) {
		stopped();
	} else {
		const [ [ , , , loader ], [ denoConfigFile ], hydrated ] = site;
		try {
			await prepareBrowserModules( denoConfigFile, loader, hydrated );
			report(
				4,
				[ "Hydrated components", "Komponenty ożywiane" ],
				"ok",
				`${hydrated.length} (${loader})`,
			);
		} catch ( error ) {
			report(
				4,
				[ "Hydrated components", "Komponenty ożywiane" ],
				"błąd",
				( error as Error ).message,
			);
		}
	}

	try {
		const orphans = await orphanCss();
		if ( orphans.length === 0 ) report( 5, [ "CSS files", "Pliki CSS" ], "ok" );
		else {
			report(
				5,
				[ "CSS files", "Pliki CSS" ],
				"uwaga",
				`${orphans[0]}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę`,
			);
			for ( const css of orphans.slice( 1 ) ) {
				note(
					`${css}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę`,
				);
			}
		}
	} catch ( error ) {
		report( 5, [ "CSS files", "Pliki CSS" ], "błąd", ( error as Error ).message );
	}
	try {
		// ten proces działa w folderze projektu (cli/doctor/doctor.ts)
		const checks = await compareTypes( Deno.cwd() );
		const stale = ( checks ?? [] ).filter( ( [ , state ] ) => state !== "same" );
		if ( stale.length === 0 ) {
			report(
				6,
				[ "Types", "Typy" ],
				"ok",
				checks === null ? "bez types/" : undefined,
			);
		} else {
			report(
				6,
				[ "Types", "Typy" ],
				"uwaga",
				`${
					stale
						.map(
							( [ file, state ] ) => `types/${file}: ${state === "missing" ? "brak" : "inny niż w paczce"}`,
						)
						.join( "\n" )
				}\nPoprawka: deno run -A jsr:@cis/tsx-web fix-types`,
			);
		}
	} catch ( error ) {
		report( 6, [ "Types", "Typy" ], "błąd", ( error as Error ).message );
	}
	return finish( FOUND_ERRORS );
}
