// @project-metadata
// Path: cli/init/init.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import type { DenoJson } from "./project-files.ts";
import { configToml, denoJson, preCommit, START_TS } from "./project-files.ts";
import { setUpGit } from "./git.ts";
import { localPackage } from "./local-package.ts";
import { formatBilingual } from "../bilingual.ts";
import { askSettings } from "./questions.ts";
import { parse } from "@std/jsonc";
import index from "../../templates/index.tsx" with { type: "text" };
import style from "../../templates/styles.css" with { type: "text" };
import extensions from "../../templates/vscode-extensions.jsonc" with { type: "text" };
import tsconfig from "../../templates/tsconfig.json" with { type: "text" };
import gitattributes from "../../templates/gitattributes.txt" with { type: "text" };
import gitignore from "../../templates/gitignore.txt" with { type: "text" };

/** Deklaracje dla edytora. Deno i Ende deklarują to samo, więc projekt dostaje tylko plik programu, w którym działa `init`. */
const TYPE_FILES = [ "Ende" in globalThis ? "ende.d.ts" : "deno.d.ts", "preact.d.ts", "preact-signals.d.ts", "LICENSE-MIT.txt" ] as const;

/**
 * Plik z types/ w paczce. Czytany dopiero, gdy jest potrzebny, a nie importem: import wciągnąłby te
 * deklaracje do sprawdzania typów paczki, gdzie kłócą się z typami wbudowanymi w Deno.
 */
const readTypeFile = async ( file: typeof TYPE_FILES[number] ): Promise<string> => await ( await fetch( new URL( `../../types/${file}`, import.meta.url ) ) ).text();

/**
 * `init name` — nowy projekt w nowym folderze; `init` — dodanie do projektu w bieżącym folderze.
 * Niczego nie nadpisuje: istniejące pliki zostają, a braki w istniejącym deno.json tylko wypisuje.
 */
export async function init( name?: string ): Promise<void> {
	const directory = name === undefined ? Deno.cwd() : `${Deno.cwd()}/${name}`;
	const settings = askSettings( name ?? directory.split( /[\\/]/ ).at( -1 ) ?? "tsx-web" );
	const wanted = denoJson( localPackage( directory ), settings );
	const existing = await projectDenoJson( directory );

	const files: (readonly [ path: string, content: string ])[] = [
		[ "ConfigTSXWEB.toml", configToml( settings ) ],
		[ "start.ts", START_TS ],
		[ "web/routes/index.tsx", index ],
		[ "web/assets/styles.css", style ],
	];
	if ( existing === null ) files.unshift( [ "deno.json", JSON.stringify( wanted, null, "\t" ) + "\n" ] );
	if ( settings.extensions ) files.push( [ ".vscode/extensions.json", extensions ] );
	if ( settings.types ) {
		files.push( [ "tsconfig.json", tsconfig ] );
		for ( const file of TYPE_FILES ) files.push( [ `types/${file}`, await readTypeFile( file ) ] );
	}
	if ( settings.gitAttributes ) files.push( [ ".gitattributes", gitattributes ] );
	if ( settings.gitIgnore ) files.push( [ ".gitignore", gitignore ] );
	if ( settings.gitHooks ) files.push( [ ".githooks/pre-commit", preCommit( settings.withoutNode ) ] );

	console.log();
	for ( const [ path, content ] of files ) {
		console.log( `${await writeNew( directory, path, content ) ? "+ created / utworzono          " : "= unchanged / już jest, bez zmian"}  ${path}` );
	}
	// strażnik musi dać się uruchomić (Windows tego nie potrzebuje i na to nie pozwala)
	if ( settings.gitHooks && Deno.build.os !== "windows" ) await Deno.chmod( `${directory}/.githooks/pre-commit`, 0o755 );
	await setUpGit( directory, { init: settings.git, hooks: settings.gitHooks } );
	if ( existing !== null ) printMissing( existing, wanted );
	console.log( `\n${formatBilingual( [ "To start:", "Uruchomienie:" ] )}\n${name === undefined ? "" : `    cd ${name}\n`}    deno task dev` );
}

/** Zapisuje plik tylko wtedy, gdy go jeszcze nie ma; false — już był. */
async function writeNew( directory: string, path: string, content: string ): Promise<boolean> {
	const file = `${directory}/${path}`;
	await Deno.mkdir( file.slice( 0, file.lastIndexOf( "/" ) ), { recursive: true } );
	try {
		await Deno.writeTextFile( file, content, { createNew: true } );
		return true;
	} catch ( error ) {
		if ( error instanceof Deno.errors.AlreadyExists ) return false;
		throw error;
	}
}

export type ExistingDenoJson = readonly [ file: string, content: Partial<DenoJson> ];

/** deno.json albo deno.jsonc, który już jest w projekcie. */
export async function projectDenoJson( directory: string ): Promise<ExistingDenoJson | null> {
	for ( const file of [ "deno.json", "deno.jsonc" ] as const ) {
		try {
			return [ file, ( parse( await Deno.readTextFile( `${directory}/${file}` ) ) ?? {} ) as Partial<DenoJson> ];
		} catch ( error ) {
			if ( !( error instanceof Deno.errors.NotFound ) ) throw error;
		}
	}
	return null;
}

/** Wypisuje wpisy, których brakuje w istniejącym deno.json; dopisuje je użytkownik. */
function printMissing( [ file, content ]: ExistingDenoJson, wanted: DenoJson ): void {
	const links = ( wanted.links ?? [] ).filter( ( path ) => !content.links?.includes( path ) );
	if ( links.length > 0 ) printAdd( "links", links.map( ( path ) => JSON.stringify( path ) ) );
	for ( const key of [ "nodeModulesDir", "vendor" ] as const ) {
		const value = wanted[key];
		if ( value !== undefined && content[key] === undefined ) printAdd( key, [ `${JSON.stringify( key )}: ${JSON.stringify( value )}` ], true );
	}
	for ( const section of [ "tasks", "imports", "compilerOptions", "fmt" ] as const ) {
		const present = content[section] ?? {};
		const missing = Object.entries( wanted[section] ).filter( ( [ key ] ) => !Object.hasOwn( present, key ) );
		if ( missing.length === 0 ) continue;
		printAdd( section, missing.map( ( [ key, value ] ) => `${JSON.stringify( key )}: ${JSON.stringify( value )}` ) );
	}

	/** `topLevel`: wpis na najwyższym poziomie pliku, a nie w dziale. */
	function printAdd( section: keyof DenoJson, lines: readonly string[], topLevel = false ): void {
		const where = topLevel ? [ `Add to ${file}:`, `Dopisz do ${file}:` ] as const : [ `Add to "${section}" in ${file}:`, `Dopisz do „${section}” w ${file}:` ] as const;
		console.log( `\n${formatBilingual( where )}` );
		for ( const line of lines ) console.log( `    ${line},` );
	}
}
