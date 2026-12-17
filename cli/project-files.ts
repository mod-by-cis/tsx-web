// @project-metadata
// Path: cli/project-files.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Pliki nowego projektu, których treść zależy od ustawień; stałe leżą w templates/. */
import paczka from "../deno.json" with { type: "json" };
import type { NazwaLoadera } from "../core/engine/loader-select.ts";
import type { Ustawienia } from "./questions.ts";

/** To, co `init` wpisuje do deno.json projektu. */
export interface DenoJson {
	/** tylko przy `init` z dysku: ścieżka do lokalnej paczki zamiast wersji z JSR */
	readonly links?: readonly string[];
	readonly tasks: Readonly<Record<string, string>>;
	readonly imports: Readonly<Record<string, string>>;
	readonly compilerOptions: Readonly<Record<string, unknown>>;
}

export function denoJson( { tec, tex }: Ustawienia, lokalna: string | null ): DenoJson {
	return {
		...( lokalna === null ? {} : { links: [ lokalna ] } ),
		tasks: {
			czytaj: "deno serve -A start.ts",
			"czytaj-pisz": "PRZELADUJ=1 deno serve -A --watch=site/,ConfigTSXWEB.toml start.ts",
			ghpages: "deno run -A start.ts ghpages",
		},
		imports: {
			"@/": "./",
			"@cis/tsx-web": `jsr:@cis/tsx-web@^${paczka.version}`,
			preact: "https://esm.sh/preact@11.2.0",
			"preact/": "https://esm.sh/preact@11.2.0/",
			"preact-render-to-string": "https://esm.sh/preact-render-to-string@6.8.3",
			...( tec ? { "highlight.js/": "https://esm.sh/highlight.js@11.12.0/" } : {} ),
			...( tex ? { katex: "https://esm.sh/katex@0.19.1", "katex/": "https://esm.sh/katex@0.19.1/" } : {} ),
		},
		compilerOptions: {
			strict: true,
			lib: [ "dom", "dom.iterable", "dom.asynciterable", "deno.ns" ],
			jsx: "react-jsx",
			jsxImportSource: "preact",
		},
	};
}

/** start.ts — plik startowy z bibliotekami, które projekt podaje silnikowi. */
export function startTs( { tec, tex }: Ustawienia ): string {
	const podane = [ "preact", "renderToString", ...( tec ? [ "hljs" ] : [] ), ...( tex ? [ "katex" ] : [] ) ];
	const linie = [
		`import { start } from "@cis/tsx-web";`,
		...( tec ? [ `import hljs from "highlight.js/lib/common";` ] : [] ),
		...( tex ? [ `import katex from "katex";` ] : [] ),
		`import * as preact from "preact";`,
		`import { renderToString } from "preact-render-to-string";`,
		"",
		`export default await start( import.meta.url, { ${podane.join( ", " )} } );`,
		"",
	];
	return linie.join( "\n" );
}

/** ConfigTSXWEB.toml. JSON.stringify daje napis poprawny także w TOML (cudzysłów, te same ucieczki). */
export function konfiguracjaToml( { tytul, jezyk, bezNode }: Ustawienia ): string {
	const loader: NazwaLoadera = bezNode ? "loader without node" : "@deno/loader with node:fs";
	return `# Ustawienia tsx-web

# język strony: <html lang="…">
jezyk = ${JSON.stringify( jezyk )}

# tytuł strony, która nie eksportuje własnego \`tytul\`
tytul = ${JSON.stringify( tytul )}

# biblioteki z deno.json dostępne w przeglądarce (w wyspach)
przegladarka = [ "preact", "preact/" ]

# zamiana TS/TSX na JS dla przeglądarki:
#   "@deno/loader with node:fs"  bez dodatkowych programów, ale używa modułów node: wbudowanych w Deno
#   "loader without node"        całkowicie bez Node, działa w Deno i w Ende; wymaga TypeScriptu 7:
#                                z rozszerzenia VS Code TypeScriptTeam.native-preview, z PATH (tsgo)
#                                albo z pełnej ścieżki w zmiennej TSGO
loader = ${JSON.stringify( loader )}
`;
}
