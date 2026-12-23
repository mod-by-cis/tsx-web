/**
 * @project-metadata
 * @path ./core/config/library-versions.ts
 * @module core/config/library-versions
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Porównuje imports w deno.json(c) projektu z kartami spisu bibliotek (mapping/).
 */

/**
 * Porównuje `imports` w deno.json projektu z kartami spisu (mapping/). Wersje bibliotek ustala tsx-web:
 * silnik jest sprawdzony z tymi wersjami, a inna wersja Preacta albo brak ?external= psuje hooki.
 *   inny adres niż w karcie → start się zatrzymuje i wypisuje wiersze do wpisania
 *   brak wiersza             → ostrzeżenie z wierszami do dopisania; start idzie dalej
 * Poprawia je samo polecenie `fix-remap` (cli/remap/fix.ts).
 */
import { importLines } from "../../mapping/import-lines.ts";
import type { ImportLine } from "../../mapping/library.ts";
import type { DenoConfig } from "./importmap.ts";

/** Wiersze spisu, których projekt nie ma, i te, które mają w projekcie inny adres. */
export type LibraryDiff = readonly [ missing: readonly ImportLine[], different: readonly ImportLine[] ];

export function compareLibraries( denoImports: DenoConfig[1] ): LibraryDiff {
	const lines = importLines();
	return [
		lines.filter( ( [ name ] ) => denoImports[name] === undefined ),
		lines.filter( ( [ name, url ] ) => denoImports[name] !== undefined && denoImports[name] !== url ),
	];
}

/** Wiersze do wklejenia w „imports”. */
export const formatLines = ( lines: readonly ImportLine[] ): string => lines.map( ( [ name, url ] ) => `    "${name}": "${url}",` ).join( "\n" );

export function checkLibraries( [ file, denoImports ]: DenoConfig ): void {
	const [ missing, different ] = compareLibraries( denoImports );
	const fix = "albo uruchom: deno run -A jsr:@cis/tsx-web fix-remap";
	if ( missing.length > 0 ) {
		console.warn( `tsx-web: w ${file.pathname} brakuje wierszy „imports” ze spisu tsx-web (${missing.length}); dopisz:\n${formatLines( missing )}\n${fix}` );
	}
	if ( different.length > 0 ) {
		throw new Error( `tsx-web: w ${file.pathname} biblioteki mają inne adresy niż w spisie tsx-web; wpisz:\n${formatLines( different )}\n${fix}` );
	}
}
