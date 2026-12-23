/**
 * @project-metadata
 * @path ./infra/deno/jobs/fix-types/type-files.ts
 * @module infra/deno/jobs/fix-types/type-files
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Pliki dla edytora kopiowane do types/ projektu (deklaracje, licencja, schemat ConfigTSXWEB.toml) i ich porównanie.
 */

import { PACKAGE_ROOT } from "../../runtime.ts";

/** Deklaracje dla edytora. Deno i Ende deklarują to samo, więc projekt dostaje tylko plik programu, w którym działa polecenie. */
export const TYPE_FILES = [
	"Ende" in globalThis ? "ende.d.ts" : "deno.d.ts",
	"preact.d.ts",
	"preact-signals.d.ts",
	"remap.d.ts",
	// typy paczki @cis/tsx-web dla TypeScriptu w edytorze bez Deno (tsconfig.json projektu)
	"tsx-web.d.ts",
	"LICENSE-MIT.txt",
	// schemat ConfigTSXWEB.toml dla edytora (core/config/config-schema.ts); wskazuje go linia `#:schema` w tym pliku
	"ConfigTSXWEB.schema.json",
] as const;

export type TypeFile = (typeof TYPE_FILES)[number];

/**
 * Plik z templates/types/ w paczce. Czytany dopiero, gdy jest potrzebny, a nie importem: import wciągnąłby te
 * deklaracje do sprawdzania typów paczki, gdzie kłócą się z typami wbudowanymi w Deno.
 */
export const readTypeFile = async ( file: TypeFile ): Promise<string> =>
	await (
		await fetch( new URL( `templates/types/${sourceName( file )}`, PACKAGE_ROOT ) )
	).text();

/**
 * Nazwa pliku w paczce: `preact.d.ts` leży jako `preact.d.ts.txt`. JSR przerabia publikowane pliki .ts
 * (np. `declare module "preact"` zamienia na `declare module "./preact"`), a do projektu ma trafić plik bez zmian.
 */
const sourceName = ( file: TypeFile ): string => file.endsWith( ".d.ts" ) ? `${file}.txt` : file;

/** Stan pliku typów w projekcie: brak, inny niż w paczce, taki sam. */
export type TypeFileState = "missing" | "different" | "same";

/** [plik, stan, treść w paczce, treść w projekcie (gdy jest)] dla każdego pliku z TYPE_FILES. */
export type TypeFileCheck = readonly [
	file: TypeFile,
	state: TypeFileState,
	packageText: string,
	projectText: string | undefined,
];

/** Bez względu na końce wierszy: po `git checkout` na Windows plik może mieć CRLF, a treść ta sama. */
const sameText = ( a: string, b: string ) => a.replaceAll( "\r\n", "\n" ) === b.replaceAll( "\r\n", "\n" );

/**
 * Porównuje types/ projektu z plikami typów paczki. `null`, gdy projekt nie ma folderu types/
 * (w `init` odpowiedź „nie”). Inne pliki w types/ nie są sprawdzane.
 */
export async function compareTypes(
	folder: string,
): Promise<TypeFileCheck[] | null> {
	if ( !( await Deno.stat( `${folder}/types` ).catch( () => null ) )?.isDirectory ) return null;
	return await Promise.all(
		TYPE_FILES.map( async ( file ): Promise<TypeFileCheck> => {
			const packageText = await readTypeFile( file );
			const projectText = await Deno.readTextFile(
				`${folder}/types/${file}`,
			).catch( () => undefined );
			if ( projectText === undefined ) return [ file, "missing", packageText, undefined ];
			return [
				file,
				sameText( packageText, projectText ) ? "same" : "different",
				packageText,
				projectText,
			];
		} ),
	);
}
