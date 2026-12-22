/**
 * @project-metadata
 * @path ./infra/deno/syntax/with-node.ts
 * @module infra/deno/syntax/with-node
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Loader "@deno/loader with node:fs".
 * @deno/loader 0.5.0 czyta pliki przez node:fs, node:process, node:os i node:tty (sys_traits, funkcja "wasm").
 * To moduły wbudowane w Deno, więc nie powstaje node_modules, ale Ende ich nie ma.
 * Rozwiązanie na teraz, dla wygody; docelowo zastępuje je loader bez Node (infra/deno/sytax/without-node.ts).
 */
// Pełne adresy jsr:, bo ten plik jest poza grafem importów paczki (infra/deno/sytax/select.ts), a skróty z deno.json paczki są pewne tylko w grafie.
// deno-lint-ignore no-import-prefix
import { type Loader, RequestedModuleType, Workspace } from "jsr:@deno/loader@^0.5.0";
// deno-lint-ignore no-import-prefix
import { encodeBase64 } from "jsr:@std/encoding@^1.0.10/base64";
import type { Prepare } from "./select.ts";
import { browserPath, isLocal } from "../../../core/paths/package.ts";

export const prepare: Prepare = async ( configFile, entries ) => {
	const loader = await new Workspace( {
		platform: "browser",
		configPath: configFile.href,
	} ).createLoader();
	// pliki paczki loader pobiera sam po pełnym adresie; punktami wejścia są tylko ożywiane komponenty projektu
	if ( entries.length > 0 ) {
		for ( const d of await loader.addEntrypoints( [ ...entries ] ) ) console.warn( d.message );
	}
	return async ( modules ) => {
		const result = new Map<string, string>();
		for ( const url of modules ) {
			try {
				result.set( url, await transpile( loader, url ) );
			} catch ( error ) {
				console.error( `[client] ${url}:`, error );
			}
		}
		return result;
	};
};

async function transpile( loader: Loader, url: string ): Promise<string> {
	const res = await loader.load( url, RequestedModuleType.Default );
	if ( res.kind !== "module" ) throw new Error( "not a local module" );
	const code = new TextDecoder().decode( res.code );
	if ( !res.sourceMap?.length || code.includes( "//# sourceMappingURL=" ) ) {
		return code;
	}
	return code + "\n" + ( await inlineSourceMap( res.sourceMap ) );
}

/**
 * Mapa źródeł wklejona jako komentarz, żeby narzędzia przeglądarki pokazywały oryginalny plik .ts/.tsx.
 * Adresy źródeł projektu i paczki zamieniamy na te ze strony (/web/…, /@tsx-web/…), a ich treść
 * wklejamy, więc przeglądarka niczego nie pobiera z file://.
 */
async function inlineSourceMap( raw: Uint8Array ): Promise<string> {
	const map: { sources?: string[]; sourcesContent?: (string | null)[] } = JSON.parse( new TextDecoder().decode( raw ) );
	const sources = map.sources ?? [];
	const contents = map.sourcesContent ?? [];
	for ( const [ i, src ] of sources.entries() ) {
		if ( src.startsWith( "file:" ) ) contents[i] ??= await Deno.readTextFile( new URL( src ) );
		if ( isLocal( src ) ) sources[i] = browserPath( src );
	}
	map.sourcesContent = contents;
	const b64 = encodeBase64( new TextEncoder().encode( JSON.stringify( map ) ) );
	return `//# sourceMappingURL=data:application/json;base64,${b64}`;
}
