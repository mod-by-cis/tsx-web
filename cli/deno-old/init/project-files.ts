/**
 * @project-metadata
 * @path ./cli/deno-old/init/project-files.ts
 * @module cli/deno-old/init/project-files
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

/** Pliki nowego projektu, których treść zależy od ustawień; stałe leżą w templates/. */
import packageConfig from "../../../deno.json" with { type: "json" };
import type { LoaderName } from "../../../core/loader/select.ts";
import type { InitSettings } from "./questions.ts";
import { browserImports, importLines } from "../../../mapping/import-lines.ts";
import PRE_COMMIT from "../../../templates/githooks-pre-commit.sh" with { type: "text" };
import NO_NPM from "../../../templates/githooks-no-npm.sh" with { type: "text" };

/** To, co `init` wpisuje do deno.json projektu. */
export interface DenoJson {
	/** tylko przy `init` z dysku: ścieżka do lokalnej paczki zamiast wersji z JSR */
	readonly links?: readonly string[];
	/** bez Node i npm: Deno nie zakłada folderu node_modules/ */
	readonly nodeModulesDir?: "none";
	/** kopie pobranych modułów w vendor/ */
	readonly vendor?: true;
	readonly tasks: Readonly<Record<string, string>>;
	readonly imports: Readonly<Record<string, string>>;
	readonly compilerOptions: Readonly<Record<string, unknown>>;
	/** styl `deno fmt` taki jak w paczce: pliki z init są w nim napisane, więc strażnik ich nie odrzuci */
	readonly fmt: Readonly<Record<string, unknown>>;
}

export function denoJson(
	localPath: string | null,
	{ withoutNode, vendor }: Pick<InitSettings, "withoutNode" | "vendor">,
): DenoJson {
	return {
		...( localPath === null ? {} : { links: [ localPath ] } ),
		...( withoutNode ? ( { nodeModulesDir: "none" } as const ) : {} ),
		...( vendor ? ( { vendor: true } as const ) : {} ),
		tasks: {
			start: "deno serve -A start.ts",
			dev: "RELOAD=1 deno serve -A --watch=. --watch-exclude=dist/,__to_delete/,.git/ start.ts",
			ghpages: "deno run -A start.ts ghpages",
		},
		imports: {
			"@/": "./",
			"@cis/tsx-web": `jsr:@cis/tsx-web@^${packageConfig.version}`,
			// biblioteki i ich bliźniaki @cis/tsx-web/remap/… — z kart spisu w mapping/
			...Object.fromEntries( importLines().map( ( [ name, url ] ) => [ name, url ] ) ),
		},
		compilerOptions: {
			strict: true,
			lib: [ "dom", "dom.iterable", "dom.asynciterable", "deno.ns" ],
			jsx: "react-jsx",
			jsxImportSource: "preact",
		},
		fmt: packageConfig.fmt,
	};
}

/** start.ts — plik startowy z bibliotekami, które projekt podaje silnikowi. */
export const START_TS = `import { start } from "@cis/tsx-web";
import hljs from "highlight.js/lib/common";
import katex from "katex";
import * as preact from "preact";
import { renderToString } from "preact-render-to-string";

export default await start( import.meta.url, { preact, renderToString, hljs, katex } );
`;

/**
 * .githooks/pre-commit: format i lint, a w projekcie bez Node i npm także zakaz npm: i node:.
 * Zawsze z końcami wierszy LF: powłoka sh nie przyjmuje końców z Windows, a szablon po klonowaniu na Windows może je mieć.
 */
export const preCommit = ( withoutNode: boolean ): string => ( withoutNode ? PRE_COMMIT + NO_NPM : PRE_COMMIT ).replaceAll( "\r\n", "\n" );

/** ConfigTSXWEB.toml. JSON.stringify daje napis poprawny także w TOML (cudzysłów, te same ucieczki). */
export function configToml( {
	title,
	language,
	withoutNode,
}: InitSettings ): string {
	const loader: LoaderName = withoutNode ? "loader without node" : "@deno/loader with node:fs";
	return `# Ustawienia tsx-web

# język strony: <html lang="…">
lang = ${JSON.stringify( language )}

# tytuł strony, która nie eksportuje własnego \`title\`
title = ${JSON.stringify( title )}

# biblioteki z deno.json dostępne w przeglądarce (w ożywianych komponentach)
browser-imports = [ ${
		browserImports()
			.map( ( name ) => JSON.stringify( name ) )
			.join( ", " )
	} ]

# zamiana TS/TSX na JS dla przeglądarki:
#   "@deno/loader with node:fs"  bez dodatkowych programów, ale używa modułów node: wbudowanych w Deno
#   "loader without node"        całkowicie bez Node, działa w Deno i w Ende; wymaga TypeScriptu 7:
#                                z rozszerzenia VS Code TypeScriptTeam.native-preview, z PATH (tsgo)
#                                albo z pełnej ścieżki w zmiennej TSGO
loader = ${JSON.stringify( loader )}

# tylko w deno task dev: sprawdzenia, które zamiast zatrzymać serwer dają ostrzeżenie
# (start, ghpages i doctor dalej się na nich zatrzymują): "guide", "state-scope", "libraries"
[dev]
warn-only = []
`;
}
