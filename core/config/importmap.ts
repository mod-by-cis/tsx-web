// @project-metadata
// Path: core/config/importmap.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Import map dla przeglądarki — bez npm. Adresy bierzemy z deno.json projektu („imports”),
 * więc przeglądarka i serwer używają tych samych modułów w tych samych wersjach,
 * a wersje zmienia się w jednym miejscu.
 */
import { parse } from "@std/jsonc";
import { browserFiles } from "../page/parts.ts";
import { ADRES_PAKIETU } from "../paths/package.ts";
import { wProjekcie } from "../paths/project.ts";

/** Treść <script type="importmap">. */
export interface ImportMap {
	readonly imports: Readonly<Record<string, string>>;
}

/** Konfiguracja Deno projektu: adres pliku i jego „imports”. */
export type KonfiguracjaDeno = readonly [ plik: URL, importy: Readonly<Record<string, string>> ];

/** Czyta deno.json (albo deno.jsonc, a w projekcie tylko dla Ende: ende.json). */
export async function konfiguracjaDeno(): Promise<KonfiguracjaDeno> {
	for ( const nazwa of [ "deno.json", "deno.jsonc", "ende.json" ] as const ) {
		const plik = wProjekcie( nazwa );
		try {
			const tresc = parse( await Deno.readTextFile( plik ) ) as { imports?: Record<string, string> } | null;
			return [ plik, tresc?.imports ?? {} ];
		} catch ( blad ) {
			if ( !( blad instanceof Deno.errors.NotFound ) ) throw blad;
		}
	}
	throw new Error( `tsx-web: brak deno.json w katalogu projektu ${wProjekcie( "./" ).href}` );
}

/** Adres https:// z deno.json; przeglądarka nie rozumie jsr:/npm:, więc to błąd konfiguracji. */
function adres( importy: KonfiguracjaDeno[1], spec: string ): string {
	const url = importy[spec];
	if ( url === undefined || !url.startsWith( "https://" ) ) {
		throw new Error( `deno.json „imports”: „${spec}” musi wskazywać adres https:// (jest: ${url})` );
	}
	return url;
}

/** Import map strony: biblioteki z ConfigTSXWEB.toml („browser-imports”) i części paczki dozwolone w przeglądarce. */
export function importMap( importy: KonfiguracjaDeno[1], biblioteki: readonly string[] ): ImportMap {
	return {
		imports: {
			"@/": "/",
			...Object.fromEntries( biblioteki.map( ( spec ) => [ spec, adres( importy, spec ) ] ) ),
			...Object.fromEntries( browserFiles().map( ( [ spec, plik ] ) => [ spec, ADRES_PAKIETU + plik ] ) ),
		},
	};
}

/** Arkusz KaTeX z tego samego pakietu co na serwerze; czcionki ładują się względem niego. */
export const arkuszKatex = ( importy: KonfiguracjaDeno[1] ): string => new URL( "dist/katex.min.css", adres( importy, "katex/" ) ).href;
