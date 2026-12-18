// @project-metadata
// Path: core/config/project.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * ConfigTSXWEB.toml — ustawienia silnika w katalogu projektu. Plik i każdy jego klucz są opcjonalne.
 *
 *   lang = "pl"                               ← <html lang="…">
 *   title = "LEKTURA"                         ← <title> strony, która nie eksportuje własnego `title`
 *   browser-imports = [ "preact", "preact/" ] ← biblioteki z deno.json dostępne w ożywianych komponentach
 *   loader = "@deno/loader with node:fs"      ← albo "loader without node": całkowicie bez Node (core/loader/select.ts)
 */
import { parse } from "@std/toml";
import { isLoaderName, LOADER_NAMES, type LoaderName } from "../loader/select.ts";
import { inProject } from "../paths/project.ts";

export const CONFIG_FILE = "ConfigTSXWEB.toml";

export interface Config {
	readonly lang: string;
	readonly title: string;
	readonly "browser-imports": readonly string[];
	readonly loader: LoaderName;
}

const DEFAULT_CONFIG: Config = { lang: "pl", title: "tsx-web", "browser-imports": [ "preact", "preact/" ], loader: "@deno/loader with node:fs" };

/** Klucz → [czy wartość jest dobra, jaka ma być]. */
const VALIDATORS = {
	lang: [ ( w ) => typeof w === "string", "napisem" ],
	title: [ ( w ) => typeof w === "string", "napisem" ],
	"browser-imports": [ ( w ) => Array.isArray( w ) && w.every( ( x ) => typeof x === "string" ), "listą napisów" ],
	loader: [ isLoaderName, `jednym z: ${LOADER_NAMES.map( ( n ) => `"${n}"` ).join( ", " )}` ],
} as const satisfies Readonly<Record<keyof Config, readonly [ isValid: ( value: unknown ) => boolean, expected: string ]>>;

const isConfigKey = ( key: string ): key is keyof Config => Object.hasOwn( DEFAULT_CONFIG, key );

/** Ustawienia projektu. Nieznany klucz (np. literówka) i zły typ wartości zatrzymują start. */
export async function readConfig(): Promise<Config> {
	let text: string;
	try {
		text = await Deno.readTextFile( inProject( CONFIG_FILE ) );
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return DEFAULT_CONFIG;
		throw error;
	}
	const entries = parse( text );
	for ( const [ key, value ] of Object.entries( entries ) ) {
		if ( !isConfigKey( key ) ) throw new Error( `${CONFIG_FILE}: nieznany klucz „${key}” (dozwolone: ${Object.keys( DEFAULT_CONFIG ).join( ", " )})` );
		const [ isValid, expected ] = VALIDATORS[key];
		if ( !isValid( value ) ) throw new Error( `${CONFIG_FILE}: „${key}” musi być ${expected}` );
	}
	return { ...DEFAULT_CONFIG, ...entries };
}
