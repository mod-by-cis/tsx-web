// @project-metadata
// Path: cli/init/init.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import type { DenoJson } from "./project-files.ts";
import { denoJson, konfiguracjaToml, preCommit, START_TS } from "./project-files.ts";
import { przygotujGit } from "./git.ts";
import { lokalnaPaczka } from "./local-package.ts";
import { formatBilingual } from "../bilingual.ts";
import { zapytaj } from "./questions.ts";
import { parse } from "@std/jsonc";
import index from "../../templates/index.tsx" with { type: "text" };
import style from "../../templates/styles.css" with { type: "text" };
import rozszerzenia from "../../templates/vscode-extensions.jsonc" with { type: "text" };
import tsconfig from "../../templates/tsconfig.json" with { type: "text" };
import gitattributes from "../../templates/gitattributes.txt" with { type: "text" };
import gitignore from "../../templates/gitignore.txt" with { type: "text" };

/** Deklaracje dla edytora. Deno i Ende deklarują to samo, więc projekt dostaje tylko plik programu, w którym działa `init`. */
const TYPY = [ "Ende" in globalThis ? "ende.d.ts" : "deno.d.ts", "preact.d.ts", "preact-signals.d.ts", "LICENSE-MIT.txt" ] as const;

/**
 * Plik z types/ w paczce. Czytany dopiero, gdy jest potrzebny, a nie importem: import wciągnąłby te
 * deklaracje do sprawdzania typów paczki, gdzie kłócą się z typami wbudowanymi w Deno.
 */
const zTypes = async ( plik: typeof TYPY[number] ): Promise<string> => await ( await fetch( new URL( `../../types/${plik}`, import.meta.url ) ) ).text();

/**
 * `init nazwa` — nowy projekt w nowym folderze; `init` — dodanie do projektu w bieżącym folderze.
 * Niczego nie nadpisuje: istniejące pliki zostają, a braki w istniejącym deno.json tylko wypisuje.
 */
export async function init( nazwa?: string ): Promise<void> {
	const katalog = nazwa === undefined ? Deno.cwd() : `${Deno.cwd()}/${nazwa}`;
	const ustawienia = zapytaj( nazwa ?? katalog.split( /[\\/]/ ).at( -1 ) ?? "tsx-web" );
	const wpisy = denoJson( lokalnaPaczka( katalog ), ustawienia );
	const istniejacy = await denoProjektu( katalog );

	const pliki: (readonly [ sciezka: string, tresc: string ])[] = [
		[ "ConfigTSXWEB.toml", konfiguracjaToml( ustawienia ) ],
		[ "start.ts", START_TS ],
		[ "web/routes/index.tsx", index ],
		[ "web/assets/styles.css", style ],
	];
	if ( istniejacy === null ) pliki.unshift( [ "deno.json", JSON.stringify( wpisy, null, "\t" ) + "\n" ] );
	if ( ustawienia.rozszerzenia ) pliki.push( [ ".vscode/extensions.json", rozszerzenia ] );
	if ( ustawienia.typy ) {
		pliki.push( [ "tsconfig.json", tsconfig ] );
		for ( const plik of TYPY ) pliki.push( [ `types/${plik}`, await zTypes( plik ) ] );
	}
	if ( ustawienia.gitAttributes ) pliki.push( [ ".gitattributes", gitattributes ] );
	if ( ustawienia.gitIgnore ) pliki.push( [ ".gitignore", gitignore ] );
	if ( ustawienia.gitHooks ) pliki.push( [ ".githooks/pre-commit", preCommit( ustawienia.bezNode ) ] );

	console.log();
	for ( const [ sciezka, tresc ] of pliki ) {
		console.log( `${await zapiszNowy( katalog, sciezka, tresc ) ? "+ created / utworzono          " : "= unchanged / już jest, bez zmian"}  ${sciezka}` );
	}
	// strażnik musi dać się uruchomić (Windows tego nie potrzebuje i na to nie pozwala)
	if ( ustawienia.gitHooks && Deno.build.os !== "windows" ) await Deno.chmod( `${katalog}/.githooks/pre-commit`, 0o755 );
	await przygotujGit( katalog, { init: ustawienia.git, hooks: ustawienia.gitHooks } );
	if ( istniejacy !== null ) wypiszBraki( istniejacy, wpisy );
	console.log( `\n${formatBilingual( [ "To start:", "Uruchomienie:" ] )}\n${nazwa === undefined ? "" : `    cd ${nazwa}\n`}    deno task czytaj-pisz` );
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

export type Istniejacy = readonly [ plik: string, tresc: Partial<DenoJson> ];

/** deno.json albo deno.jsonc, który już jest w projekcie. */
export async function denoProjektu( katalog: string ): Promise<Istniejacy | null> {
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
	const links = ( wpisy.links ?? [] ).filter( ( sciezka ) => !tresc.links?.includes( sciezka ) );
	if ( links.length > 0 ) dopisz( "links", links.map( ( sciezka ) => JSON.stringify( sciezka ) ) );
	for ( const klucz of [ "nodeModulesDir", "vendor" ] as const ) {
		const wartosc = wpisy[klucz];
		if ( wartosc !== undefined && tresc[klucz] === undefined ) dopisz( klucz, [ `${JSON.stringify( klucz )}: ${JSON.stringify( wartosc )}` ], true );
	}
	for ( const dzial of [ "tasks", "imports", "compilerOptions", "fmt" ] as const ) {
		const jest = tresc[dzial] ?? {};
		const braki = Object.entries( wpisy[dzial] ).filter( ( [ klucz ] ) => !Object.hasOwn( jest, klucz ) );
		if ( braki.length === 0 ) continue;
		dopisz( dzial, braki.map( ( [ klucz, wartosc ] ) => `${JSON.stringify( klucz )}: ${JSON.stringify( wartosc )}` ) );
	}

	/** `glowny`: wpis na najwyższym poziomie pliku, a nie w dziale. */
	function dopisz( dzial: keyof DenoJson, linie: readonly string[], glowny = false ): void {
		const gdzie = glowny ? [ `Add to ${plik}:`, `Dopisz do ${plik}:` ] as const : [ `Add to "${dzial}" in ${plik}:`, `Dopisz do „${dzial}” w ${plik}:` ] as const;
		console.log( `\n${formatBilingual( gdzie )}` );
		for ( const linia of linie ) console.log( `    ${linia},` );
	}
}
