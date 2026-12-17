// @project-metadata
// Path: cli/init.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import type { DenoJson } from "./project-files.ts";
import { denoJson, konfiguracjaToml, startTs } from "./project-files.ts";
import { zapytaj } from "./questions.ts";
import { parse } from "@std/jsonc";
import index from "../templates/index.tsx" with { type: "text" };
import style from "../templates/styles.css" with { type: "text" };
import tsconfig from "../templates/tsconfig.json" with { type: "text" };

/**
 * types/deno.d.ts z paczki. Czytany dopiero, gdy jest potrzebny, a nie importem: import wciągnąłby te
 * deklaracje do sprawdzania typów paczki, gdzie kłócą się z typami wbudowanymi w Deno.
 */
const typyDeno = async (): Promise<string> => await ( await fetch( new URL( "../types/deno.d.ts", import.meta.url ) ) ).text();

/**
 * `init nazwa` — nowy projekt w nowym folderze; `init` — dodanie do projektu w bieżącym folderze.
 * Niczego nie nadpisuje: istniejące pliki zostają, a braki w istniejącym deno.json tylko wypisuje.
 */
export async function init( nazwa?: string ): Promise<void> {
	const katalog = nazwa === undefined ? Deno.cwd() : `${Deno.cwd()}/${nazwa}`;
	const ustawienia = zapytaj( nazwa ?? katalog.split( /[\\/]/ ).at( -1 ) ?? "tsx-web" );
	const wpisy = denoJson( ustawienia );
	const istniejacy = await denoProjektu( katalog );

	const pliki: (readonly [ sciezka: string, tresc: string ])[] = [
		[ "ConfigTSXWEB.toml", konfiguracjaToml( ustawienia ) ],
		[ "start.ts", startTs( ustawienia ) ],
		[ "site/routes/index.tsx", index ],
		[ "site/static/styles.css", style ],
	];
	if ( istniejacy === null ) pliki.unshift( [ "deno.json", JSON.stringify( wpisy, null, "\t" ) + "\n" ] );
	if ( ustawienia.typy ) pliki.push( [ "tsconfig.json", tsconfig ], [ "types/deno.d.ts", await typyDeno() ] );

	for ( const [ sciezka, tresc ] of pliki ) console.log( `${await zapiszNowy( katalog, sciezka, tresc ) ? "+ utworzono" : "= już jest, bez zmian"}  ${sciezka}` );
	if ( istniejacy !== null ) wypiszBraki( istniejacy, wpisy );
	console.log( `\nUruchomienie:${nazwa === undefined ? "" : `  cd ${nazwa}`}\n  deno task czytaj-pisz` );
}

/** Zapisuje plik tylko wtedy, gdy go jeszcze nie ma; false — już był. */
async function zapiszNowy( katalog: string, sciezka: string, tresc: string ): Promise<boolean> {
	const plik = `${katalog}/${sciezka}`;
	await Deno.mkdir( plik.slice( 0, plik.lastIndexOf( "/" ) ), { recursive: true } );
	try {
		await Deno.writeTextFile( plik, tresc, { createNew: true } );
		return true;
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.AlreadyExists ) return false;
		throw blad;
	}
}

type Istniejacy = readonly [ plik: string, tresc: Partial<DenoJson> ];

/** deno.json albo deno.jsonc, który już jest w projekcie. */
async function denoProjektu( katalog: string ): Promise<Istniejacy | null> {
	for ( const plik of [ "deno.json", "deno.jsonc" ] as const ) {
		try {
			return [ plik, ( parse( await Deno.readTextFile( `${katalog}/${plik}` ) ) ?? {} ) as Partial<DenoJson> ];
		} catch ( blad ) {
			if ( !( blad instanceof Deno.errors.NotFound ) ) throw blad;
		}
	}
	return null;
}

/** Wypisuje wpisy, których brakuje w istniejącym deno.json; dopisuje je użytkownik. */
function wypiszBraki( [ plik, tresc ]: Istniejacy, wpisy: DenoJson ): void {
	for ( const dzial of [ "tasks", "imports", "compilerOptions" ] as const ) {
		const jest = tresc[dzial] ?? {};
		const braki = Object.entries( wpisy[dzial] ).filter( ( [ klucz ] ) => !Object.hasOwn( jest, klucz ) );
		if ( braki.length === 0 ) continue;
		console.log( `\nDopisz w ${plik}, w „${dzial}”:` );
		for ( const [ klucz, wartosc ] of braki ) console.log( `  ${JSON.stringify( klucz )}: ${JSON.stringify( wartosc )},` );
	}
}
