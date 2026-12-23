/**
 * @project-metadata
 * @path ./core/config/importmap.ts
 * @module core/config/importmap
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Import map dla przeglądarki z konfiguracji projektu (deno.json / deno.jsonc), bez npm; adres CSS KaTeX.
 */

/**
 * Import map dla przeglądarki — bez npm. Adresy bierzemy z deno.json projektu („imports”),
 * więc przeglądarka i serwer używają tych samych modułów w tych samych wersjach,
 * a wersje zmienia się w jednym miejscu.
 */
import { parse } from "@std/jsonc";
import { browserFiles } from "../page/parts.ts";
import { hostFs } from "../paths/fs.ts";
import { PACKAGE_PATH } from "../paths/package.ts";
import { inProject } from "../paths/project.ts";

/** Treść <script type="importmap">. */
export interface ImportMap {
	readonly imports: Readonly<Record<string, string>>;
}

/** Konfiguracja Deno projektu: adres pliku i jego „imports”. */
export type DenoConfig = readonly [
	file: URL,
	denoImports: Readonly<Record<string, string>>,
];

/** Czyta deno.json (albo deno.jsonc, a w projekcie tylko dla Ende: ende.json). */
export async function readDenoConfig(): Promise<DenoConfig> {
	for ( const name of [ "deno.json", "deno.jsonc", "ende.json" ] as const ) {
		const file = inProject( name );
		const raw = await hostFs().readTextFile( file );
		if ( raw === null ) continue;
		const content = parse( raw ) as { imports?: Record<string, string> } | null;
		return [ file, content?.imports ?? {} ];
	}
	throw new Error(
		`tsx-web: brak deno.json ani deno.jsonc w katalogu projektu ${inProject( "./" ).href}`,
	);
}

/** Adres https:// z deno.json; przeglądarka nie rozumie jsr:/npm:, więc to błąd konfiguracji. */
function importUrl( denoImports: DenoConfig[1], spec: string ): string {
	const url = denoImports[spec];
	if ( url === undefined || !url.startsWith( "https://" ) ) {
		throw new Error(
			`deno.json(c) „imports”: „${spec}” musi wskazywać adres https:// (jest: ${url})`,
		);
	}
	return url;
}

/** Import map strony: biblioteki z ConfigTSXWEB.toml („browser-imports”) i części paczki dozwolone w przeglądarce. */
export function importMap(
	denoImports: DenoConfig[1],
	libraries: readonly string[],
): ImportMap {
	return {
		imports: {
			"@/": "/",
			...Object.fromEntries(
				libraries.map( ( spec ) => [ spec, importUrl( denoImports, spec ) ] ),
			),
			...Object.fromEntries(
				browserFiles().map( ( [ spec, file ] ) => [ spec, PACKAGE_PATH + file ] ),
			),
		},
	};
}

/** Arkusz KaTeX z tego samego pakietu co na serwerze; czcionki ładują się względem niego. */
export const katexStylesheet = ( denoImports: DenoConfig[1] ): string => new URL( "dist/katex.min.css", importUrl( denoImports, "katex/" ) ).href;
