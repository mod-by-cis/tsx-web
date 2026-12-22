/**
 * @project-metadata
 * @path ./infra/deno/syntax/without-node.ts
 * @module infra/deno/syntax/without-node
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Loader "loader without node" — zamiennik @deno/loader bez żadnego modułu node:. Działa w Deno i w Ende.
 *
 * TS/TSX → JS robi natywny TypeScript (tsgo) jako osobny proces: tylko usuwa typy i JSX
 * (--noCheck --noResolve), importy zostawia bez zmian, a mapę źródeł z treścią oryginału
 * wkleja do pliku (sourceRoot "/" → przeglądarka widzi /web/…, /@tsx-web/…).
 * Skąd bierze się program: infra/deno/sytax/typescript.ts.
 *
 * Źródła leżą w dwóch miejscach: w projekcie i w paczce (po publikacji pod https://jsr.io/…). Dlatego każde
 * wywołanie układa je w katalogu tymczasowym tak, jak widzi je przeglądarka, i tam uruchamia tsgo.
 * DO ROZWAŻENIA W PRZYSZŁOŚCI: transpilator jako wasm (np. deno_ast z Rust), bez osobnego programu.
 */
import type { Prepare } from "./select.ts";
import { EXTENSION_ID, findTypeScript } from "./typescript.ts";
import { browserPath } from "../../../core/paths/package.ts";

export const prepare: Prepare = async () => {
	const program = await findTypeScript();
	return ( modules ) => transpile( program, modules );
};

/** Jedno wywołanie tsgo dla listy modułów (URL) → URL → JS z wklejoną mapą źródeł. */
async function transpile(
	program: string,
	modules: readonly string[],
): Promise<ReadonlyMap<string, string>> {
	const directory = await Deno.makeTempDir( { prefix: "tsx-web-tsgo-" } );
	try {
		const files: (readonly [ url: string, file: string ])[] = [];
		for ( const url of modules ) {
			const source = await readText( url );
			if ( source === null ) {
				console.error( `[client] ${url}: brak pliku` );
				continue;
			}
			// "./" na początku: argument zaczynający się od "@" (np. @tsx-web/…) TypeScript wziąłby za plik z opcjami
			const file = `.${decodeURIComponent( browserPath( url ) )}`;
			await Deno.mkdir(
				`${directory}/zrodla/${file.slice( 0, file.lastIndexOf( "/" ) )}`,
				{ recursive: true },
			);
			await Deno.writeTextFile( `${directory}/zrodla/${file}`, source );
			files.push( [ url, file ] );
		}
		if ( files.length > 0 ) {
			await runTsgo(
				program,
				`${directory}/zrodla`,
				files.map( ( [ , file ] ) => file ),
			);
		}

		const result = new Map<string, string>();
		for ( const [ url, file ] of files ) {
			try {
				result.set(
					url,
					await Deno.readTextFile(
						`${directory}/wynik/${file.replace( /\.tsx?$/, ".js" )}`,
					),
				);
			} catch ( error ) {
				if ( !( error instanceof Deno.errors.NotFound ) ) throw error;
				console.error( `[client] ${url}: nie został przetranspilowany` );
			}
		}
		return result;
	} finally {
		await Deno.remove( directory, { recursive: true } );
	}
}

async function runTsgo(
	program: string,
	sourceDir: string,
	files: readonly string[],
): Promise<void> {
	const args = [
		...[ "--noCheck", "--noResolve", "--skipLibCheck" ],
		...[ "--jsx", "react-jsx", "--jsxImportSource", "preact" ],
		...[
			"--target",
			"es2022",
			"--module",
			"esnext",
			"--moduleResolution",
			"bundler",
		],
		...[ "--inlineSourceMap", "--inlineSources", "--sourceRoot", "/" ],
		...[ "--rootDir", ".", "--outDir", "../wynik" ],
		...files,
	];
	let result: Deno.CommandOutput;
	try {
		result = await new Deno.Command( program, {
			args,
			cwd: sourceDir,
			stdout: "piped",
			stderr: "piped",
		} ).output();
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) {
			throw new Error(
				[
					"TypeScript >= 7.1.0",
					`EN  Not found: ${program}. Install TypeScript >= 7.1.0 (VS Code extension ${EXTENSION_ID}, local ts7 directory, or PATH), or set TSGO to the full path of tsc or tsgo.`,
					`PL  Nie znaleziono: ${program}. Zainstaluj TypeScript >= 7.1.0 (rozszerzenie VS Code ${EXTENSION_ID}, lokalny katalog ts7 lub PATH) albo ustaw w TSGO pełną ścieżkę do tsc lub tsgo.`,
					`    https://marketplace.visualstudio.com/items?itemName=${EXTENSION_ID}`,
				].join( "\n" ),
			);
		}
		throw error;
	}
	const messages = new TextDecoder().decode( result.stdout )
		+ new TextDecoder().decode( result.stderr );
	if ( messages.trim() !== "" ) console.warn( `[tsgo]\n${messages.trim()}` );
	// 0 = bez uwag, 2 = uwagi (np. błąd składni), ale pliki wyemitowane; inne = porażka
	if ( result.code !== 0 && result.code !== 2 ) throw new Error( `tsgo zakończył się kodem ${result.code}` );
}

/** Źródło modułu albo null, gdy go nie ma. */
async function readText( url: string ): Promise<string | null> {
	if ( !url.startsWith( "file:" ) ) return await readFromPackage( url );
	try {
		return await Deno.readTextFile( new URL( url ) );
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return null;
		throw error;
	}
}

/** Plik paczki z JSR. Adres zawiera wersję, więc treść się nie zmienia: raz pobrana zostaje w pamięci podręcznej (praca bez sieci). */
async function readFromPackage( url: string ): Promise<string | null> {
	const cache = await caches.open( "tsx-web" );
	const saved = await cache.match( url );
	if ( saved !== undefined ) return await saved.text();
	const response = await fetch( url );
	if ( !response.ok ) {
		await response.body?.cancel();
		return null;
	}
	const content = await response.text();
	await cache.put( url, new Response( content ) );
	return content;
}
