// @project-metadata
// Path: cli/init/git.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { formatBilingual } from "../bilingual.ts";

/** Wynik polecenia git: [udało się, wypisany tekst]; null — programu git nie ma. */
async function git( katalog: string, ...argumenty: string[] ): Promise<readonly [ ok: boolean, wyjscie: string ] | null> {
	try {
		const { success, stdout } = await new Deno.Command( "git", { args: argumenty, cwd: katalog, stdout: "piped", stderr: "null" } ).output();
		return [ success, new TextDecoder().decode( stdout ).trim() ];
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) return null;
		throw blad;
	}
}

/**
 * `git init` w folderze projektu, chyba że już leży w repozytorium. Gdy projekt ma .githooks/ i jest
 * głównym folderem repozytorium, włącza strażnika: `git config core.hooksPath .githooks`.
 */
export async function przygotujGit( katalog: string, { init, hooks }: { readonly init: boolean; readonly hooks: boolean } ): Promise<void> {
	const korzen = await git( katalog, "rev-parse", "--show-toplevel" );
	if ( korzen === null ) {
		if ( init || hooks ) console.log( `\n${formatBilingual( [ "git not found; skipped git init and the hook.", "Nie znaleziono git; pominięto git init i strażnika." ] )}` );
		return;
	}
	let wRepozytorium = korzen[0];
	if ( init && !wRepozytorium ) {
		wRepozytorium = ( await git( katalog, "init", "--quiet" ) )?.[0] ?? false;
		console.log( wRepozytorium ? "+ git init" : `\n${formatBilingual( [ "git init failed.", "git init się nie udał." ] )}` );
	} else if ( init ) {
		console.log( "= git init  (already in a repository / już jest w repozytorium)" );
	}
	if ( !hooks || !wRepozytorium ) return;
	const glowny = ( await git( katalog, "rev-parse", "--show-toplevel" ) )?.[1];
	const tenSam = ( await Deno.realPath( katalog ) ) === ( glowny === undefined ? "" : await Deno.realPath( glowny ).catch( () => "" ) );
	if ( tenSam && ( await git( katalog, "config", "core.hooksPath", ".githooks" ) )?.[0] ) {
		console.log( "+ git config core.hooksPath .githooks" );
	} else {
		console.log(
			`\n${
				formatBilingual( [ "Turn on the hook in the main folder of the repository:", "Włącz strażnika w głównym folderze repozytorium:" ] )
			}\n    git config core.hooksPath .githooks`,
		);
	}
}
