// @project-metadata
// Path: core/config/project.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * ConfigTSXWEB.toml — ustawienia silnika w katalogu projektu. Plik i każdy jego klucz są opcjonalne.
 *
 *   lang = "pl"                               ← <html lang="…">
 *   title = "LEKTURA"                         ← <title> strony, która nie eksportuje własnego `tytul`
 *   browser-imports = [ "preact", "preact/" ] ← biblioteki z deno.json dostępne w ożywianych komponentach
 *   loader = "@deno/loader with node:fs"      ← albo "loader without node": całkowicie bez Node (core/loader/select.ts)
 */
import { parse } from "@std/toml";
import { jestLoaderem, type NazwaLoadera, NAZWY_LOADEROW } from "../loader/select.ts";
import { wProjekcie } from "../paths/project.ts";

export const PLIK_KONFIGURACJI = "ConfigTSXWEB.toml";

export interface Konfiguracja {
	readonly lang: string;
	readonly title: string;
	readonly "browser-imports": readonly string[];
	readonly loader: NazwaLoadera;
}

const DOMYSLNA: Konfiguracja = { lang: "pl", title: "tsx-web", "browser-imports": [ "preact", "preact/" ], loader: "@deno/loader with node:fs" };

/** Klucz → [czy wartość jest dobra, jaka ma być]. */
const WARTOSCI = {
	lang: [ ( w ) => typeof w === "string", "napisem" ],
	title: [ ( w ) => typeof w === "string", "napisem" ],
	"browser-imports": [ ( w ) => Array.isArray( w ) && w.every( ( x ) => typeof x === "string" ), "listą napisów" ],
	loader: [ jestLoaderem, `jednym z: ${NAZWY_LOADEROW.map( ( n ) => `"${n}"` ).join( ", " )}` ],
} as const satisfies Readonly<Record<keyof Konfiguracja, readonly [ dobra: ( wartosc: unknown ) => boolean, jaka: string ]>>;

const jestKluczem = ( klucz: string ): klucz is keyof Konfiguracja => Object.hasOwn( DOMYSLNA, klucz );

/** Ustawienia projektu. Nieznany klucz (np. literówka) i zły typ wartości zatrzymują start. */
export async function konfiguracja(): Promise<Konfiguracja> {
	let tekst: string;
	try {
		tekst = await Deno.readTextFile( wProjekcie( PLIK_KONFIGURACJI ) );
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) return DOMYSLNA;
		throw blad;
	}
	const wpisy = parse( tekst );
	for ( const [ klucz, wartosc ] of Object.entries( wpisy ) ) {
		if ( !jestKluczem( klucz ) ) throw new Error( `${PLIK_KONFIGURACJI}: nieznany klucz „${klucz}” (dozwolone: ${Object.keys( DOMYSLNA ).join( ", " )})` );
		const [ dobra, jaka ] = WARTOSCI[klucz];
		if ( !dobra( wartosc ) ) throw new Error( `${PLIK_KONFIGURACJI}: „${klucz}” musi być ${jaka}` );
	}
	return { ...DOMYSLNA, ...wpisy };
}
