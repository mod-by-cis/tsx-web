/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/doctor/report.ts
 * @module cli/deno-new/cli/jobs/doctor/report
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { type BilingualMessage, formatBilingual } from "../bilingual.ts";

/** Wynik kroku: wszystko dobrze, coś do poprawy (strona działa), albo coś, co zatrzyma start. */
export type Verdict = "ok" | "uwaga" | "błąd";

/** Liczniki [błędy, uwagi]. `doctor` działa w dwóch procesach, więc drugi dostaje stan pierwszego w argumentach (DOCTOR_ARG). */
const counts: [ errors: number, warnings: number ] = [ 0, 0 ];

/** Argument, z którym plik startowy projektu robi kroki 3–5 zamiast otwierać serwer (mod.ts). */
export const DOCTOR_ARG = "doctor";

/** Kod wyjścia drugiego procesu, gdy znalazł błędy i sam wypisał podsumowanie. Każdy inny niż 0 znaczy, że się wysypał. */
export const FOUND_ERRORS = 2;

/** Przejmuje liczniki z pierwszego procesu. */
export function continueCounts( errors: number, warnings: number ): void {
	counts[0] = errors;
	counts[1] = warnings;
}

export const currentCounts = (): readonly [
	errors: number,
	warnings: number,
] => [ ...counts ];

/**
 * Wiersz kroku, np. `ok     3. Pages / Strony — 6`, a pod nim szczegóły z wcięciem.
 * Szczegóły to zwykle komunikat błędu silnika, po polsku, jak przy starcie serwera.
 */
export function report(
	step: number,
	[ en, pl ]: BilingualMessage,
	verdict: Verdict,
	details?: string,
): void {
	if ( verdict === "błąd" ) counts[0]++;
	if ( verdict === "uwaga" ) counts[1]++;
	console.log( `${verdict.padEnd( 6 )} ${step}. ${en} / ${pl}` );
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
	console.log( `uwaga    ${details}` );
}

/** Dalszych kroków nie da się zrobić bez poprawy wcześniejszego. */
export const stopped = (): void =>
	console.log(
		formatBilingual( [
			"Further steps need the error above fixed.",
			"Dalsze kroki wymagają poprawy błędu wyżej.",
		] ),
	);

/** Podsumowanie i kod wyjścia: 1, gdy jest jakiś błąd (nadaje się do hooka git). */
export function finish( exitCodeOnErrors = 1 ): never {
	const [ errors, warnings ] = counts;
	console.log();
	console.log(
		formatBilingual( [
			`Errors: ${errors}, warnings: ${warnings}.`,
			`Błędy: ${errors}, uwagi: ${warnings}.`,
		] ),
	);
	Deno.exit( errors > 0 ? exitCodeOnErrors : 0 );
}
