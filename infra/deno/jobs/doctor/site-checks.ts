/**
 * @project-metadata
 * @path ./infra/deno/jobs/doctor/site-checks.ts
 * @module infra/deno/jobs/doctor/site-checks
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Kroki 3–6 polecenia doctor wołane z pliku startowego projektu.
 */

import { orphanCss } from "../../../../core/page/styles.ts";
import { prepareBrowserModules } from "../../syntax/partial-hydration-modules.ts";
import { type LoadedSite, loadPages, type Provided } from "../../../../core/server/start.tsx";
import { compareTypes } from "../fix-types/type-files.ts";
import { continueCounts, finish, FOUND_ERRORS, note, parseDoctorLang, pickText, report, stopped } from "./report.ts";

/**
 * Kroki 3–6 polecenia `doctor` (jobs/doctor/run.ts), wołane z mod-new.ts, gdy plik startowy dostał argument `doctor`.
 * Pierwsze trzy elementy tablicy to [błędy, uwagi, język] z kroków 1–2. Każdy krok łapie swój błąd, żeby zawsze było podsumowanie.
 */
export async function runSiteChecks(
	startFile: string,
	provided: Provided,
	[ errors = "0", warnings = "0", rawLang ]: readonly string[],
): Promise<never> {
	continueCounts( Number( errors ), Number( warnings ), parseDoctorLang( rawLang ) );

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
		report( 3, [ "Pages", "Strony" ], "error", ( error as Error ).message );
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
				"error",
				( error as Error ).message,
			);
		}
	}

	try {
		const orphans = await orphanCss();
		const orphanMsg = ( css: string ) =>
			pickText( [
				`${css}: no matching .tsx file — this CSS will not be included on any page`,
				`${css}: brak pliku .tsx o tej samej nazwie — ten CSS nie trafi na żadną stronę`,
			] );
		if ( orphans.length === 0 ) report( 5, [ "CSS files", "Pliki CSS" ], "ok" );
		else {
			report(
				5,
				[ "CSS files", "Pliki CSS" ],
				"warn",
				orphanMsg( orphans[0] ?? "" ),
			);
			for ( const css of orphans.slice( 1 ) ) note( orphanMsg( css ) );
		}
	} catch ( error ) {
		report( 5, [ "CSS files", "Pliki CSS" ], "error", ( error as Error ).message );
	}
	try {
		const checks = await compareTypes( Deno.cwd() );
		const stale = ( checks ?? [] ).filter( ( [ , state ] ) => state !== "same" );
		if ( stale.length === 0 ) {
			report(
				6,
				[ "Types", "Typy" ],
				"ok",
				checks === null ? pickText( [ "no types/", "bez types/" ] ) : undefined,
			);
		} else {
			const lines = stale.map( ( [ file, state ] ) =>
				pickText( [
					`types/${file}: ${state === "missing" ? "missing" : "differs from package"}`,
					`types/${file}: ${state === "missing" ? "brak" : "inny niż w paczce"}`,
				] )
			);
			const fix = pickText( [
				"To fix: deno run -A jsr:@cis/tsx-web fix-types",
				"Poprawka: deno run -A jsr:@cis/tsx-web fix-types",
			] );
			report( 6, [ "Types", "Typy" ], "warn", `${lines.join( "\n" )}\n${fix}` );
		}
	} catch ( error ) {
		report( 6, [ "Types", "Typy" ], "error", ( error as Error ).message );
	}
	return finish( FOUND_ERRORS );
}
