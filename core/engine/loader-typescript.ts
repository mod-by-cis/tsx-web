// @project-metadata
// Path: core/engine/loader-typescript.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Szuka natywnego TypeScriptu 7 (tsc, dawniej tsgo) dla "loader without node". Kolejność:
 *
 *   1. zmienna TSGO — pełna ścieżka; świadomy wybór użytkownika wygrywa
 *   2. rozszerzenie VS Code TypeScript (Native Preview), w najnowszej zainstalowanej wersji;
 *      poleca je .vscode/extensions.json z `init`
 *   3. "tsgo" z PATH
 *
 * Folder node_modules w rozszerzeniu to tylko miejsce na dysku: program jest natywny i działa bez Node.
 */

export const ROZSZERZENIE = "TypeScriptTeam.native-preview";

const SYSTEMY: Readonly<Partial<Record<typeof Deno.build.os, string>>> = { windows: "win32", darwin: "darwin", linux: "linux" };
const PROCESORY: Readonly<Record<typeof Deno.build.arch, string>> = { x86_64: "x64", aarch64: "arm64" };

/** Ścieżka programu albo nazwa "tsgo" do znalezienia w PATH. */
export async function programTypeScript(): Promise<string> {
	return Deno.env.get( "TSGO" ) ?? await zRozszerzenia() ?? "tsgo";
}

/** Program z rozszerzenia VS Code albo null, gdy rozszerzenia nie ma. */
async function zRozszerzenia(): Promise<string | null> {
	const dom = Deno.env.get( Deno.build.os === "windows" ? "USERPROFILE" : "HOME" );
	if ( dom === undefined ) return null;
	const rozszerzenia = `${dom}/.vscode/extensions`;
	const program = `node_modules/@typescript/typescript-${SYSTEMY[Deno.build.os]}-${PROCESORY[Deno.build.arch]}/lib/tsc${Deno.build.os === "windows" ? ".exe" : ""}`;
	for ( const folder of await wersje( rozszerzenia ) ) {
		const plik = `${rozszerzenia}/${folder}/${program}`;
		if ( ( await Deno.stat( plik ).catch( brakuje ) )?.isFile ) return plik;
	}
	return null;
}

/** Foldery rozszerzenia, np. "typescriptteam.native-preview-1.0.2-win32-x64", od najnowszej wersji (1.0.10 przed 1.0.2). */
async function wersje( rozszerzenia: string ): Promise<string[]> {
	const poczatek = `${ROZSZERZENIE.toLowerCase()}-`;
	const foldery: string[] = [];
	try {
		for await ( const wpis of Deno.readDir( rozszerzenia ) ) if ( wpis.isDirectory && wpis.name.startsWith( poczatek ) ) foldery.push( wpis.name );
	} catch ( blad ) {
		brakuje( blad );
	}
	return foldery.sort( ( a, b ) => b.localeCompare( a, "en", { numeric: true } ) );
}

/** null, gdy pliku albo folderu nie ma; inny błąd idzie dalej. */
function brakuje( blad: unknown ): null {
	if ( blad instanceof Deno.errors.NotFound ) return null;
	throw blad;
}
