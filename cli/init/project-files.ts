// @project-metadata
// Path: cli/init/project-files.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Pliki nowego projektu, których treść zależy od ustawień; stałe leżą w templates/. */
import packageConfig from "../../deno.json" with { type: "json" };
import type { LoaderName } from "../../core/loader/select.ts";
import type { InitSettings } from "./questions.ts";
import PRE_COMMIT from "../../templates/githooks-pre-commit.sh" with { type: "text" };
import NO_NPM from "../../templates/githooks-no-npm.sh" with { type: "text" };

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

export function denoJson( localPath: string | null, { withoutNode, vendor }: Pick<InitSettings, "withoutNode" | "vendor"> ): DenoJson {
	return {
		...( localPath === null ? {} : { links: [ localPath ] } ),
		...( withoutNode ? { nodeModulesDir: "none" } as const : {} ),
		...( vendor ? { vendor: true } as const : {} ),
		tasks: {
			start: "deno serve -A start.ts",
			dev: "RELOAD=1 deno serve -A --watch=. --watch-exclude=dist/,__to_delete/,.git/ start.ts",
			ghpages: "deno run -A start.ts ghpages",
		},
		imports: {
			"@/": "./",
			"@cis/tsx-web": `jsr:@cis/tsx-web@^${packageConfig.version}`,
			preact: "https://esm.sh/preact@11.3.0",
			"preact/": "https://esm.sh/preact@11.3.0/",
			// ?external= zostawia w kodzie biblioteki gołe "preact", "preact/hooks", "@preact/signals-core"…
			// Rozwiązuje je ta sama mapa (tu i w przeglądarce), więc każda biblioteka jest w jednym egzemplarzu.
			// Bez tego esm.sh dołącza własną kopię Preacta i hooki przestają działać (błąd „__H”).
			"preact-render-to-string": "https://esm.sh/preact-render-to-string@6.8.4?external=preact",
			"@preact/signals": "https://esm.sh/@preact/signals@2.12.0?external=preact,@preact/signals-core",
			"@preact/signals/utils": "https://esm.sh/@preact/signals@2.12.0/utils?external=preact,@preact/signals-core,@preact/signals",
			"@preact/signals-core": "https://esm.sh/@preact/signals-core@1.15.0",
			"highlight.js/": "https://esm.sh/highlight.js@11.13.0/",
			katex: "https://esm.sh/katex@0.19.1",
			"katex/": "https://esm.sh/katex@0.19.1/",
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
export function configToml( { title, language, withoutNode }: InitSettings ): string {
	const loader: LoaderName = withoutNode ? "loader without node" : "@deno/loader with node:fs";
	return `# Ustawienia tsx-web

# język strony: <html lang="…">
lang = ${JSON.stringify( language )}

# tytuł strony, która nie eksportuje własnego \`title\`
title = ${JSON.stringify( title )}

# biblioteki z deno.json dostępne w przeglądarce (w ożywianych komponentach)
browser-imports = [ "preact", "preact/", "@preact/signals", "@preact/signals/utils", "@preact/signals-core" ]

# zamiana TS/TSX na JS dla przeglądarki:
#   "@deno/loader with node:fs"  bez dodatkowych programów, ale używa modułów node: wbudowanych w Deno
#   "loader without node"        całkowicie bez Node, działa w Deno i w Ende; wymaga TypeScriptu 7:
#                                z rozszerzenia VS Code TypeScriptTeam.native-preview, z PATH (tsgo)
#                                albo z pełnej ścieżki w zmiennej TSGO
loader = ${JSON.stringify( loader )}
`;
}
