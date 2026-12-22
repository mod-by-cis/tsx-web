/**
 * @project-metadata
 * @path ./infra/deno/syntax/typescript.ts
 * @module infra/deno/syntax/typescript
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Szuka natywnego TypeScriptu >= 7.1.0 (tsc, dawniej tsgo) dla "loader without node". Kolejność:
 *
 *   1. zmienna TSGO — pełna ścieżka; świadomy wybór użytkownika wygrywa
 *   2. lokalny katalog ts7 (%LOCALAPPDATA%/ts7 na Windows, ${XDG_DATA_HOME ?? HOME/.local/share}/tsx-web/ts7 poza Windows)
 *   3. rozszerzenie VS Code TypeScript (Native Preview), w najnowszej zainstalowanej wersji;
 *      poleca je .vscode/extensions.json z `init`
 *   4. "tsc" oraz "tsgo" z PATH
 *
 * Folder node_modules w rozszerzeniu to tylko miejsce na dysku: program jest natywny i działa bez Node.
 */

export const EXTENSION_ID = "TypeScriptTeam.native-preview";
const MIN_VERSION = [ 7, 1, 0 ] as const;

const OS_NAMES: Readonly<Partial<Record<typeof Deno.build.os, string>>> = {
	windows: "win32",
	darwin: "darwin",
	linux: "linux",
};
const CPU_NAMES: Readonly<Record<typeof Deno.build.arch, string>> = {
	x86_64: "x64",
	aarch64: "arm64",
};

/** Ścieżka natywnego TypeScriptu >= 7.1.0. */
export async function findTypeScript(): Promise<string> {
	const minLabel = MIN_VERSION.join( "." );
	const envTsgo = Deno.env.get( "TSGO" );
	if ( envTsgo !== undefined && envTsgo !== "" ) {
		const out = await readVersion( envTsgo );
		if ( out === null ) {
			throw new Error(
				`TypeScript >= ${minLabel}: TSGO="${envTsgo}" not found or failed to run --version.`,
			);
		}
		const ver = parseVersion( out );
		if ( ver === null || !isAtLeast( ver, MIN_VERSION ) ) {
			throw new Error(
				`TypeScript >= ${minLabel}: TSGO="${envTsgo}" reported "${out}".`,
			);
		}
		return envTsgo;
	}

	const candidates: string[] = [
		...( await fromLocalInstall() ),
		...( await fromExtensionCandidates() ),
		"tsc",
		"tsgo",
	];
	let rejected: string | undefined;
	for ( const candidate of candidates ) {
		const out = await readVersion( candidate );
		if ( out === null ) continue;
		const ver = parseVersion( out );
		if ( ver !== null && isAtLeast( ver, MIN_VERSION ) ) return candidate;
		rejected ??= `${candidate} (${out})`;
	}

	throw new Error(
		[
			`TypeScript >= ${minLabel}`,
			`EN  Not found${
				rejected ? ` (incompatible: ${rejected})` : ""
			}. Install TypeScript >= ${minLabel} (VS Code extension ${EXTENSION_ID}, local ts7 directory, or PATH), or set TSGO.`,
			`PL  Nie znaleziono${
				rejected ? ` (niezgodna wersja: ${rejected})` : ""
			}. Zainstaluj TypeScript >= ${minLabel} (rozszerzenie VS Code ${EXTENSION_ID}, lokalny katalog ts7 lub PATH) albo ustaw zmienną TSGO.`,
			`    https://marketplace.visualstudio.com/items?itemName=${EXTENSION_ID}`,
		].join( "\n" ),
	);
}

function parseVersion( text: string ): readonly [ number, number, number ] | null {
	const m = text.match( /(\d+)\.(\d+)\.(\d+)/ );
	if ( !m ) return null;
	const major = Number( m[1] );
	const minor = Number( m[2] );
	const patch = Number( m[3] );
	if ( Number.isNaN( major ) || Number.isNaN( minor ) || Number.isNaN( patch ) ) return null;
	return [ major, minor, patch ];
}

function isAtLeast(
	[ a1, a2, a3 ]: readonly [ number, number, number ],
	[ b1, b2, b3 ]: readonly [ number, number, number ],
): boolean {
	if ( a1 !== b1 ) return a1 > b1;
	if ( a2 !== b2 ) return a2 > b2;
	return a3 >= b3;
}

async function readVersion( program: string ): Promise<string | null> {
	try {
		const { success, stdout, stderr } = await new Deno.Command( program, {
			args: [ "--version" ],
			stdout: "piped",
			stderr: "piped",
		} ).output();
		if ( !success ) return null;
		const output = new TextDecoder().decode( stdout ) + new TextDecoder().decode( stderr );
		return output.trim() || null;
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return null;
		throw error;
	}
}

function localTs7Dir(): string | null {
	if ( Deno.build.os === "windows" ) {
		const localAppData = Deno.env.get( "LOCALAPPDATA" );
		return localAppData ? `${localAppData}/ts7` : null;
	}
	const dataHome = Deno.env.get( "XDG_DATA_HOME" );
	if ( dataHome ) return `${dataHome}/tsx-web/ts7`;
	const home = Deno.env.get( "HOME" );
	return home ? `${home}/.local/share/tsx-web/ts7` : null;
}

async function fromLocalInstall(): Promise<string[]> {
	const dir = localTs7Dir();
	if ( dir === null ) return [];
	const names = Deno.build.os === "windows" ? new Set( [ "tsc.exe", "tsgo.exe" ] ) : new Set( [ "tsc", "tsgo" ] );
	const found: string[] = [];
	const walk = async ( current: string ): Promise<void> => {
		try {
			for await ( const entry of Deno.readDir( current ) ) {
				const full = `${current}/${entry.name}`;
				if ( entry.isDirectory ) await walk( full );
				else if ( entry.isFile && names.has( entry.name.toLowerCase() ) ) found.push( full );
			}
		} catch ( error ) {
			nullIfMissing( error );
		}
	};
	await walk( dir );
	return found.sort( ( a, b ) => b.localeCompare( a, "en", { numeric: true } ) );
}

/** Kandydaci z rozszerzenia VS Code, od najnowszej wersji. */
async function fromExtensionCandidates(): Promise<string[]> {
	const home = Deno.env.get(
		Deno.build.os === "windows" ? "USERPROFILE" : "HOME",
	);
	const osName = OS_NAMES[Deno.build.os];
	if ( home === undefined || osName === undefined ) return [];
	const extensionsDir = `${home}/.vscode/extensions`;
	const program = `node_modules/@typescript/typescript-${osName}-${CPU_NAMES[Deno.build.arch]}/lib/tsc${Deno.build.os === "windows" ? ".exe" : ""}`;
	const found: string[] = [];
	for ( const folder of await versions( extensionsDir ) ) {
		const file = `${extensionsDir}/${folder}/${program}`;
		if ( ( await Deno.stat( file ).catch( nullIfMissing ) )?.isFile ) found.push( file );
	}
	return found;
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
