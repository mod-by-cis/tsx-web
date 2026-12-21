// @project-metadata
// Path: core/loader/typescript.ts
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

export const EXTENSION_ID = "TypeScriptTeam.native-preview";

const OS_NAMES: Readonly<Partial<Record<typeof Deno.build.os, string>>> = { windows: "win32", darwin: "darwin", linux: "linux" };
const CPU_NAMES: Readonly<Record<typeof Deno.build.arch, string>> = { x86_64: "x64", aarch64: "arm64" };

/** Ścieżka programu albo nazwa "tsgo" do znalezienia w PATH. */
export async function findTypeScript(): Promise<string> {
	return Deno.env.get( "TSGO" ) ?? await fromExtension() ?? "tsgo";
}

/** Program z rozszerzenia VS Code albo null, gdy rozszerzenia nie ma. */
async function fromExtension(): Promise<string | null> {
	const home = Deno.env.get( Deno.build.os === "windows" ? "USERPROFILE" : "HOME" );
	if ( home === undefined ) return null;
	const extensionsDir = `${home}/.vscode/extensions`;
	const program = `node_modules/@typescript/typescript-${OS_NAMES[Deno.build.os]}-${CPU_NAMES[Deno.build.arch]}/lib/tsc${Deno.build.os === "windows" ? ".exe" : ""}`;
	for ( const folder of await versions( extensionsDir ) ) {
		const file = `${extensionsDir}/${folder}/${program}`;
		if ( ( await Deno.stat( file ).catch( nullIfMissing ) )?.isFile ) return file;
	}
	return null;
}

/** Foldery rozszerzenia, np. "typescriptteam.native-preview-1.0.2-win32-x64", od najnowszej wersji (1.0.10 przed 1.0.2). */
async function versions( extensionsDir: string ): Promise<string[]> {
	const folderPrefix = `${EXTENSION_ID.toLowerCase()}-`;
	const folders: string[] = [];
	try {
		for await ( const entry of Deno.readDir( extensionsDir ) ) if ( entry.isDirectory && entry.name.startsWith( folderPrefix ) ) folders.push( entry.name );
	} catch ( error ) {
		nullIfMissing( error );
	}
	return folders.sort( ( a, b ) => b.localeCompare( a, "en", { numeric: true } ) );
}

/** null, gdy pliku albo folderu nie ma; inny błąd idzie dalej. */
function nullIfMissing( error: unknown ): null {
	if ( error instanceof Deno.errors.NotFound ) return null;
	throw error;
}
