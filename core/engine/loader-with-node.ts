// @project-metadata
// Path: core/engine/loader-with-node.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Loader "@deno/loader with node:fs".
 * @deno/loader 0.5.0 czyta pliki przez node:fs, node:process, node:os i node:tty (sys_traits, funkcja "wasm").
 * To moduły wbudowane w Deno, więc nie powstaje node_modules, ale Ende ich nie ma.
 * Rozwiązanie na teraz, dla wygody; docelowo zastępuje je loader bez Node (core/engine/loader-without-node.ts).
 */
// Pełne adresy jsr:, bo ten plik jest poza grafem importów paczki (core/engine/loader-select.ts), a skróty z deno.json paczki są pewne tylko w grafie.
// deno-lint-ignore no-import-prefix
import { type Loader, RequestedModuleType, Workspace } from "jsr:@deno/loader@^0.5.0";
// deno-lint-ignore no-import-prefix
import { encodeBase64 } from "jsr:@std/encoding@^1.0.10/base64";
import type { Przygotuj } from "./loader-select.ts";
import { adresNaStronie, jestLokalny } from "./paths-package.ts";

export const przygotuj: Przygotuj = async ( konfiguracja, wyspy ) => {
	const loader = await new Workspace( { platform: "browser", configPath: konfiguracja.href } ).createLoader();
	// pliki paczki loader pobiera sam po pełnym adresie; punktami wejścia są tylko wyspy projektu
	if ( wyspy.length > 0 ) { for ( const d of await loader.addEntrypoints( [ ...wyspy ] ) ) console.warn( d.message ); }
	return async ( moduly ) => {
		const wynik = new Map<string, string>();
		for ( const url of moduly ) {
			try {
				wynik.set( url, await transpile( loader, url ) );
			} catch ( blad ) {
				console.error( `[client] ${url}:`, blad );
			}
		}
		return wynik;
	};
};

async function transpile( loader: Loader, url: string ): Promise<string> {
	const res = await loader.load( url, RequestedModuleType.Default );
	if ( res.kind !== "module" ) throw new Error( "not a local module" );
	const code = new TextDecoder().decode( res.code );
	if ( !res.sourceMap?.length || code.includes( "//# sourceMappingURL=" ) ) {
		return code;
	}
	return code + "\n" + await inlineSourceMap( res.sourceMap );
}

/**
 * Source map as an inline comment, so DevTools shows the original .ts/.tsx.
 * Sources of the project and of the package are rewritten to server paths (/site/client/…, /@tsx-web/…) and their
 * text is embedded, so the browser never has to fetch anything from file://.
 */
async function inlineSourceMap( raw: Uint8Array ): Promise<string> {
	const map: { sources?: string[]; sourcesContent?: (string | null)[] } = JSON
		.parse( new TextDecoder().decode( raw ) );
	const sources = map.sources ?? [];
	const contents = map.sourcesContent ?? [];
	for ( const [ i, src ] of sources.entries() ) {
		if ( src.startsWith( "file:" ) ) contents[i] ??= await Deno.readTextFile( new URL( src ) );
		if ( jestLokalny( src ) ) sources[i] = adresNaStronie( src );
	}
	map.sourcesContent = contents;
	const b64 = encodeBase64( new TextEncoder().encode( JSON.stringify( map ) ) );
	return `//# sourceMappingURL=data:application/json;base64,${b64}`;
}
