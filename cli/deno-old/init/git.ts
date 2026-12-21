/**
 * @project-metadata
 * @path ./cli/deno-old/init/git.ts
 * @module cli/deno-old/init/git
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { formatBilingual } from "../bilingual.ts";

/** Wynik polecenia git: [udało się, wypisany tekst]; null — programu git nie ma. */
async function git(
	directory: string,
	...args: string[]
): Promise<readonly [ ok: boolean, output: string ] | null> {
	try {
		const { success, stdout } = await new Deno.Command( "git", {
			args: args,
			cwd: directory,
			stdout: "piped",
			stderr: "null",
		} ).output();
		return [ success, new TextDecoder().decode( stdout ).trim() ];
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return null;
		throw error;
	}
}

/**
 * `git init` w folderze projektu, chyba że już leży w repozytorium. Gdy projekt ma .githooks/ i jest
 * głównym folderem repozytorium, włącza strażnika: `git config core.hooksPath .githooks`.
 */
export async function setUpGit(
	directory: string,
	{ init, hooks }: { readonly init: boolean; readonly hooks: boolean },
): Promise<void> {
	const root = await git( directory, "rev-parse", "--show-toplevel" );
	if ( root === null ) {
		if ( init || hooks ) {
			console.log(
				`\n${formatBilingual( [ "git not found; skipped git init and the hook.", "Nie znaleziono git; pominięto git init i strażnika." ] )}`,
			);
		}
		return;
	}
	let inRepository = root[0];
	if ( init && !inRepository ) {
		inRepository = ( await git( directory, "init", "--quiet" ) )?.[0] ?? false;
		console.log(
			inRepository ? "+ git init" : `\n${formatBilingual( [ "git init failed.", "git init się nie udał." ] )}`,
		);
	} else if ( init ) {
		console.log(
			"= git init  (already in a repository / już jest w repozytorium)",
		);
	}
	if ( !hooks || !inRepository ) return;
	const topLevel = ( await git( directory, "rev-parse", "--show-toplevel" ) )?.[1];
	const isTopLevel = ( await Deno.realPath( directory ) )
		=== ( topLevel === undefined ? "" : await Deno.realPath( topLevel ).catch( () => "" ) );
	if (
		isTopLevel
		&& ( await git( directory, "config", "core.hooksPath", ".githooks" ) )?.[0]
	) {
		console.log( "+ git config core.hooksPath .githooks" );
	} else {
		console.log(
			`\n${
				formatBilingual( [
					"Turn on the hook in the main folder of the repository:",
					"Włącz strażnika w głównym folderze repozytorium:",
				] )
			}\n    git config core.hooksPath .githooks`,
		);
	}
}
