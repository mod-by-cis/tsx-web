/**
 * @project-metadata
 * @path ./infra/deno/jobs/doctor/report.ts
 * @module infra/deno/jobs/doctor/report
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Raport polecenia doctor: werdykty kroków, liczniki błędów i uwag, język raportu.
 */

import { Lang } from "../../config/config-msg.ts";
import { type BilingualMessage, formatBilingual } from "../bilingual.ts";

/** Wynik kroku: wszystko dobrze, coś do poprawy (strona działa), albo coś, co zatrzyma start. */
export type Verdict = "ok" | "warn" | "error";

/** Liczniki [błędy, uwagi] oraz język raportu przekazywane między procesami (DOCTOR_ARG). */
const counts: [ errors: number, warnings: number ] = [ 0, 0 ];
let reportLang: Lang | undefined;

/** Argument, z którym plik startowy projektu robi kroki 3–6 zamiast otwierać serwer (mod-new.ts). */
export const DOCTOR_ARG = "doctor";

/** Kod wyjścia drugiego procesu, gdy znalazł błędy i sam wypisał podsumowanie. Każdy inny niż 0 znaczy, że się wysypał. */
export const FOUND_ERRORS = 2;

export function parseDoctorLang( raw: string | undefined ): Lang | undefined {
	return raw === Lang.En || raw === Lang.Pl ? raw : undefined;
}

/** Ustawia lub przejmuje liczniki i język raportu. */
export function continueCounts(
	errors: number,
	warnings: number,
	lang?: Lang,
): void {
	counts[0] = errors;
	counts[1] = warnings;
	reportLang = lang;
}

export const currentCounts = (): readonly [
	errors: number,
	warnings: number,
] => [ ...counts ];

/** Wybiera wersję językową (albo format dwujęzyczny, gdy uruchomiono start.ts doctor bezpośrednio). */
export function pickText( [ en, pl ]: BilingualMessage ): string {
	if ( reportLang === Lang.En ) return en;
	if ( reportLang === Lang.Pl ) return pl;
	return formatBilingual( [ en, pl ] );
}

function verdictLabel( verdict: Verdict ): string {
	if ( verdict === "ok" ) return "ok";
	if ( verdict === "warn" ) return reportLang === Lang.En ? "warn" : "uwaga";
	return reportLang === Lang.En ? "error" : "błąd";
}

/** Wiersz kroku, a pod nim szczegóły z wcięciem. */
export function report(
	step: number,
	[ en, pl ]: BilingualMessage,
	verdict: Verdict,
	details?: string,
): void {
	if ( verdict === "error" ) counts[0]++;
	if ( verdict === "warn" ) counts[1]++;
	const title = reportLang === Lang.En ? en : reportLang === Lang.Pl ? pl : `${en} / ${pl}`;
	console.log( `${verdictLabel( verdict ).padEnd( 6 )} ${step}. ${title}` );
	if ( details !== undefined ) {
		console.log(
			details
				.split( "\n" )
				.map( ( line ) => `         ${line}` )
				.join( "\n" ),
		);
	}
}

/** Uwaga do kroku, który już ma swój wiersz (np. kolejny osierocony CSS). */
export function note( details: string ): void {
	counts[1]++;
	console.log( `${verdictLabel( "warn" ).padEnd( 8 )} ${details}` );
}

/** Dalszych kroków nie da się zrobić bez poprawy wcześniejszego. */
export const stopped = (): void =>
	console.log(
		pickText( [
			"Further steps need the error above fixed.",
			"Dalsze kroki wymagają poprawy błędu wyżej.",
		] ),
	);

/** Podsumowanie i kod wyjścia: 1, gdy jest jakiś błąd (nadaje się do hooka git). */
export function finish( exitCodeOnErrors = 1 ): never {
	const [ errors, warnings ] = counts;
	console.log();
	console.log(
		pickText( [
			`Errors: ${errors}, warnings: ${warnings}.`,
			`Błędy: ${errors}, uwagi: ${warnings}.`,
		] ),
	);
	Deno.exit( errors > 0 ? exitCodeOnErrors : 0 );
}
