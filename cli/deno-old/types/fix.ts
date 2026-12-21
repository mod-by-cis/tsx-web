/**
 * @project-metadata
 * @path ./cli/deno-old/types/fix.ts
 * @module cli/deno-old/types/fix
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { formatBilingual } from "../bilingual.ts";
import { projectDenoJson } from "../init/init.ts";
import { compareTypes, TYPE_FILES } from "./type-files.ts";

/** Pierwsze wolne miejsce w __to_delete/types/: `plik`, a gdy jest zajęte, `plik.1`, `plik.2`… */
async function freeTrashPath( folder: string, file: string ): Promise<string> {
	const base = `${folder}/__to_delete/types/${file}`;
	for ( let i = 0;; i++ ) {
		const path = i === 0 ? base : `${base}.${i}`;
		if ( !( await Deno.stat( path ).catch( () => null ) ) ) return path;
	}
}

/**
 * `fix-types` — odświeża types/ w projekcie plikami typów paczki (te same, które daje `init`):
 *   + brakujący plik tworzy
 *   ~ inny niż w paczce zastępuje; starą wersję najpierw przenosi do __to_delete/types/
 *   = taki sam pomija
 * Nowy plik dostaje końce wierszy starego (LF albo CRLF). Innych plików w types/ i tsconfig.json nie dotyka.
 * Gdy projekt nie ma types/, tworzy folder: wpisanie polecenia to wyraźna prośba.
 */
export async function fixTypes(): Promise<void> {
	const folder = Deno.cwd();
	if ( ( await projectDenoJson( folder ) ) === null ) {
		console.error(
			formatBilingual( [
				"No deno.json / deno.jsonc here: run it in the project folder.",
				"Nie ma tu deno.json ani deno.jsonc: uruchom w folderze projektu.",
			] ),
		);
		Deno.exit( 1 );
	}
	await Deno.mkdir( `${folder}/types`, { recursive: true } );
	const checks = ( await compareTypes( folder ) ) ?? [];
	for ( const [ file, state, packageText, projectText ] of checks ) {
		const path = `${folder}/types/${file}`;
		if ( state === "same" ) {
			console.log( `= types/${file}` );
			continue;
		}
		let text = packageText.replaceAll( "\r\n", "\n" );
		if ( state === "different" && projectText !== undefined ) {
			if ( projectText.includes( "\r\n" ) ) text = text.replaceAll( "\n", "\r\n" );
			const trash = await freeTrashPath( folder, file );
			await Deno.mkdir( `${folder}/__to_delete/types`, { recursive: true } );
			await Deno.rename( path, trash );
		}
		await Deno.writeTextFile( path, text );
		console.log( `${state === "missing" ? "+" : "~"} types/${file}` );
	}
	if ( checks.length !== TYPE_FILES.length ) Deno.exit( 1 );
	if ( checks.some( ( [ , state ] ) => state === "different" ) ) {
		console.log(
			formatBilingual( [
				"Old versions are in __to_delete/types/.",
				"Stare wersje są w __to_delete/types/.",
			] ),
		);
	}
}
