// @project-metadata
// Path: core/engine/loader-without-node.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Loader "loader without node" — zamiennik @deno/loader bez żadnego modułu node:. Działa w Deno i w Ende.
 *
 * TS/TSX → JS robi natywny TypeScript (tsgo) jako osobny proces: tylko usuwa typy i JSX
 * (--noCheck --noResolve), importy zostawia bez zmian, a mapę źródeł z treścią oryginału
 * wkleja do pliku (sourceRoot "/" → przeglądarka widzi /site/…, /@tsx-web/…).
 * Skąd bierze się program: core/engine/loader-typescript.ts.
 *
 * Źródła leżą w dwóch miejscach: w projekcie i w paczce (po publikacji pod https://jsr.io/…). Dlatego każde
 * wywołanie układa je w katalogu tymczasowym tak, jak widzi je przeglądarka, i tam uruchamia tsgo.
 * DO ROZWAŻENIA W PRZYSZŁOŚCI: transpilator jako wasm (np. deno_ast z Rust), bez osobnego programu.
 */
import type { Przygotuj } from "./loader-select.ts";
import { wDwochJezykach } from "../common/messages.ts";
import { programTypeScript, ROZSZERZENIE } from "./loader-typescript.ts";
import { adresNaStronie } from "./paths-package.ts";

export const przygotuj: Przygotuj = async () => {
	const program = await programTypeScript();
	return ( moduly ) => transpiluj( program, moduly );
};

/** Jedno wywołanie tsgo dla listy modułów (URL) → URL → JS z wklejoną mapą źródeł. */
async function transpiluj( program: string, moduly: readonly string[] ): Promise<ReadonlyMap<string, string>> {
	const katalog = await Deno.makeTempDir( { prefix: "tsx-web-tsgo-" } );
	try {
		const pliki: (readonly [ url: string, plik: string ])[] = [];
		for ( const url of moduly ) {
			const zrodlo = await czytaj( url );
			if ( zrodlo === null ) {
				console.error( `[client] ${url}: brak pliku` );
				continue;
			}
			// "./" na początku: argument zaczynający się od "@" (np. @tsx-web/…) TypeScript wziąłby za plik z opcjami
			const plik = `.${decodeURIComponent( adresNaStronie( url ) )}`;
			await Deno.mkdir( `${katalog}/zrodla/${plik.slice( 0, plik.lastIndexOf( "/" ) )}`, { recursive: true } );
			await Deno.writeTextFile( `${katalog}/zrodla/${plik}`, zrodlo );
			pliki.push( [ url, plik ] );
		}
		if ( pliki.length > 0 ) await uruchomTsgo( program, `${katalog}/zrodla`, pliki.map( ( [ , plik ] ) => plik ) );

		const wynik = new Map<string, string>();
		for ( const [ url, plik ] of pliki ) {
			try {
				wynik.set( url, await Deno.readTextFile( `${katalog}/wynik/${plik.replace( /\.tsx?$/, ".js" )}` ) );
			} catch ( blad ) {
				if ( !( blad instanceof Deno.errors.NotFound ) ) throw blad;
				console.error( `[client] ${url}: nie został przetranspilowany` );
			}
		}
		return wynik;
	} finally {
		await Deno.remove( katalog, { recursive: true } );
	}
}

async function uruchomTsgo( program: string, zrodla: string, pliki: readonly string[] ): Promise<void> {
	const args = [
		...[ "--noCheck", "--noResolve", "--skipLibCheck" ],
		...[ "--jsx", "react-jsx", "--jsxImportSource", "preact" ],
		...[ "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler" ],
		...[ "--inlineSourceMap", "--inlineSources", "--sourceRoot", "/" ],
		...[ "--rootDir", ".", "--outDir", "../wynik" ],
		...pliki,
	];
	let wynik: Deno.CommandOutput;
	try {
		wynik = await new Deno.Command( program, { args, cwd: zrodla, stdout: "piped", stderr: "piped" } ).output();
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) {
			throw new Error( `TypeScript 7\n${
				wDwochJezykach( [
					`Not found: ${program}. Install the VS Code extension ${ROZSZERZENIE}, or set TSGO to the full path of tsc or tsgo.`,
					`Nie znaleziono: ${program}. Zainstaluj rozszerzenie VS Code ${ROZSZERZENIE} albo ustaw w TSGO pełną ścieżkę do tsc lub tsgo.`,
				] )
			}\n    https://marketplace.visualstudio.com/items?itemName=${ROZSZERZENIE}` );
		}
		throw blad;
	}
	const komunikaty = new TextDecoder().decode( wynik.stdout ) + new TextDecoder().decode( wynik.stderr );
	if ( komunikaty.trim() !== "" ) console.warn( `[tsgo]\n${komunikaty.trim()}` );
	// 0 = bez uwag, 2 = uwagi (np. błąd składni), ale pliki wyemitowane; inne = porażka
	if ( wynik.code !== 0 && wynik.code !== 2 ) throw new Error( `tsgo zakończył się kodem ${wynik.code}` );
}

/** Źródło modułu albo null, gdy go nie ma. */
async function czytaj( url: string ): Promise<string | null> {
	if ( !url.startsWith( "file:" ) ) return await czytajZPaczki( url );
	try {
		return await Deno.readTextFile( new URL( url ) );
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) return null;
		throw blad;
	}
}

/** Plik paczki z JSR. Adres zawiera wersję, więc treść się nie zmienia: raz pobrana zostaje w pamięci podręcznej (praca bez sieci). */
async function czytajZPaczki( url: string ): Promise<string | null> {
	const pamiec = await caches.open( "tsx-web" );
	const zapisana = await pamiec.match( url );
	if ( zapisana !== undefined ) return await zapisana.text();
	const odpowiedz = await fetch( url );
	if ( !odpowiedz.ok ) {
		await odpowiedz.body?.cancel();
		return null;
	}
	const tresc = await odpowiedz.text();
	await pamiec.put( url, new Response( tresc ) );
	return tresc;
}
