/**
 * @project-metadata
 * @path ./infra/deno/jobs/init/run.ts
 * @module infra/deno/jobs/init/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie init: tworzy nowy projekt tsx-web (deno.jsonc, ConfigTSXWEB.toml, start.ts, strona, typy, Git).
 */

import { parse } from "@std/jsonc";
import packageConfigText from "../../../../deno.jsonc" with { type: "text" };
import { browserImports, importLines } from "../../../../mapping/import-lines.ts";
import index from "../../../../templates/index.tsx.txt" with { type: "text" };
import style from "../../../../templates/styles.css" with { type: "text" };
import extensions from "../../../../templates/vscode-extensions.jsonc" with { type: "text" };
import vscodeSettings from "../../../../templates/vscode-settings.jsonc" with { type: "text" };
import tsconfig from "../../../../templates/tsconfig.json" with { type: "text" };
import gitattributes from "../../../../templates/gitattributes.txt" with { type: "text" };
import gitignore from "../../../../templates/gitignore.txt" with { type: "text" };
import PRE_COMMIT from "../../../../templates/githooks-pre-commit.sh" with { type: "text" };
import NO_NPM from "../../../../templates/githooks-no-npm.sh" with { type: "text" };
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang, SubInitFlag } from "../../config/config-reg.ts";
import { PACKAGE_ROOT } from "../../runtime.ts";
import { readTypeFile, TYPE_FILES } from "../fix-types/type-files.ts";
import { CONFIG_SCHEMA_FILE } from "../../../../core/config/config-schema.ts";
import { PART_ALIASES } from "../../../../core/page/parts.ts";
import { cliArgs, pickedFlags, printDryRun, stringOption } from "../shared.ts";

/** Własny deno.jsonc paczki: import jako tekst, bo import `type: "json"` nie przyjmuje komentarzy JSONC. */
const packageConfig = parse( packageConfigText ) as unknown as {
	readonly version: string;
	readonly fmt: Readonly<Record<string, unknown>>;
};

export interface DenoJson {
	readonly links?: readonly string[];
	readonly nodeModulesDir: "none";
	readonly vendor?: true;
	readonly exclude?: readonly string[];
	readonly tasks: Readonly<Record<string, string>>;
	readonly imports: Readonly<Record<string, string>>;
	readonly compilerOptions: Readonly<Record<string, unknown>>;
	readonly fmt: Readonly<Record<string, unknown>>;
}

export type ExistingDenoJson = readonly [
	file: string,
	content: Partial<DenoJson>,
];

const START_TS = `import { start } from "@cis/tsx-web";
import hljs from "highlight.js/lib/common";
import katex from "katex";
import * as preact from "preact";
import { renderToString } from "preact-render-to-string";

export default await start( import.meta.url, { preact, renderToString, hljs, katex } );
`;

const preCommit = (): string => ( PRE_COMMIT + NO_NPM ).replaceAll( "\r\n", "\n" );

const segments = ( path: string ): string[] => path.split( "/" ).filter( ( segment ) => segment !== "" );

export function localPackage( directory: string ): string | null {
	if ( PACKAGE_ROOT.protocol !== "file:" ) return null;
	const windows = Deno.build.os === "windows";
	const packageSegments = segments( decodeURIComponent( PACKAGE_ROOT.pathname ) );
	const projectSegments = segments(
		windows ? directory.replaceAll( "\\", "/" ) : directory,
	);
	const equal = ( a: string | undefined, b: string | undefined ): boolean => windows ? a?.toLowerCase() === b?.toLowerCase() : a === b;
	if ( windows && !equal( packageSegments[0], projectSegments[0] ) ) return null;
	let shared = 0;
	while (
		shared < Math.min( packageSegments.length, projectSegments.length )
		&& equal( packageSegments[shared], projectSegments[shared] )
	) shared++;
	const up = projectSegments.slice( shared ).map( () => ".." );
	return [
		...( up.length > 0 ? up : [ "." ] ),
		...packageSegments.slice( shared ),
	].join( "/" );
}

export function denoJson(
	localPath: string | null,
	vendor: boolean,
	types = true,
): DenoJson {
	return {
		...( localPath === null ? {} : { links: [ localPath ] } ),
		nodeModulesDir: "none",
		...( vendor ? { vendor: true as const } : {} ),
		...( types ? { exclude: [ "types/" ] } : {} ),
		tasks: {
			start: "deno serve -A start.ts",
			dev: "RELOAD=1 deno serve -A --watch=. --watch-exclude=dist/,trash/,.git/ start.ts",
			ghpages: "deno run -A start.ts ghpages",
			// CLI tsx-web w projekcie: deno task x doctor, deno task x new page koty, deno task x --ui (z `links` — wersja z dysku)
			x: `deno run -A jsr:@cis/tsx-web@^${packageConfig.version}`,
		},
		imports: {
			"@/": "./",
			"@cis/tsx-web": `jsr:@cis/tsx-web@^${packageConfig.version}`,
			// skróty grup części: @u/section = @cis/tsx-web/elements/universal/section, @p/tec = @cis/tsx-web/pipes/tec
			...Object.fromEntries( PART_ALIASES.map( ( [ alias, prefix ] ) => [ alias, `jsr:/@cis/tsx-web@^${packageConfig.version}/${prefix}` ] ) ),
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

/** Adres kopii schematu w JSR — gdy projekt nie ma types/ (albo ktoś woli adres zamiast kopii); wymaga sieci. */
const jsrSchemaUrl = (): string => `https://jsr.io/@cis/tsx-web/${packageConfig.version}/templates/types/${CONFIG_SCHEMA_FILE}`;

/**
 * ConfigTSXWEB.toml nowego projektu. Pierwsza linia `#:schema` wskazuje edytorowi schemat (podpowiedzi kluczy, opisy, sprawdzanie):
 * kopię w types/ (bez sieci) albo, gdy projekt nie ma types/, adres w JSR.
 */
function configToml( title: string, language: string, localSchema: boolean ): string {
	const schema = localSchema ? `#:schema ./types/${CONFIG_SCHEMA_FILE}\n# zamiast kopii w types/ (wymaga sieci): #:schema ${jsrSchemaUrl()}` : `#:schema ${jsrSchemaUrl()}`;
	return `${schema}

# Ustawienia tsx-web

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

# domyślny transpilator TS/TSX → JS dla przeglądarki: natywny TypeScript >= 7.1.0
# całkowicie bez Node, działa w Deno i w Ende (TSGO, katalog ts7, rozszerzenie VS Code lub PATH)
loader = "loader without node"

# podłoga CSS (warstwa reset, najsłabsza): true wyłącza dany plik
# - CssDisabledNormalize: ujednolicenie różnic między przeglądarkami (core/page/normalize.css)
# - CssDisabledHardReset: pełne zerowanie stylów przeglądarki (core/page/reset.css)
CssDisabledNormalize = false
CssDisabledHardReset = false

# nawigacja (guidebar): "Row" — belki u góry strony, "Col" — kolumna z lewej otwierana przyciskiem w prawym górnym rogu
GuideBarAxis = "Row"

# przy "Col": true — kolumna przypięta na starcie (stoi obok treści); pinezka w kolumnie zmienia to w przeglądarce
GuideBarColPinned = false

# nagłówki Section zostają u góry przy przewijaniu, dopóki trwa ich sekcja; pojedynczą sekcję wyłącza atrybut stickyDisabled
StickyHeadings = true

# tylko w deno task dev:
# - warn-only: sprawdzenia, które zamiast zatrzymać serwer dają ostrzeżenie
#   (start, ghpages i doctor dalej się na nich zatrzymują): "guide", "state-scope", "libraries"
# - loader: tymczasowe obejście wyłącznie do testów (@deno/loader używa modułów node:* wbudowanych w Deno, nie działa w Ende)
[dev]
warn-only = []
# loader = "@deno/loader with node:fs"
`;
}

export async function projectDenoJson(
	directory: string,
): Promise<ExistingDenoJson | null> {
	for ( const file of [ "deno.json", "deno.jsonc" ] as const ) {
		try {
			return [
				file,
				( parse( await Deno.readTextFile( `${directory}/${file}` ) )
					?? {} ) as unknown as Partial<DenoJson>,
			];
		} catch ( error ) {
			if ( !( error instanceof Deno.errors.NotFound ) ) throw error;
		}
	}
	return null;
}

async function writeNew(
	directory: string,
	path: string,
	content: string,
): Promise<boolean> {
	const file = `${directory}/${path}`;
	const sep = Math.max( file.lastIndexOf( "/" ), file.lastIndexOf( "\\" ) );
	if ( sep > 0 ) await Deno.mkdir( file.slice( 0, sep ), { recursive: true } );
	try {
		await Deno.writeTextFile( file, content, { createNew: true } );
		return true;
	} catch ( error ) {
		if ( error instanceof Deno.errors.AlreadyExists ) return false;
		throw error;
	}
}

async function git(
	directory: string,
	...args: string[]
): Promise<readonly [ ok: boolean, output: string ] | null> {
	try {
		const { success, stdout } = await new Deno.Command( "git", {
			args,
			cwd: directory,
			stdout: "piped",
			stderr: "null",
		} ).output();
		return [ success, new TextDecoder().decode( stdout ).trim() ];
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return null;
		throw error;
	}
}

async function setUpGit(
	directory: string,
	opts: { readonly init: boolean; readonly hooks: boolean },
	t: ( en: string, pl: string ) => string,
): Promise<void> {
	const root = await git( directory, "rev-parse", "--show-toplevel" );
	if ( root === null ) {
		if ( opts.init || opts.hooks ) {
			console.log(
				`\n${t( "git not found; skipped git init and the hook.", "Nie znaleziono git; pominięto git init i strażnika." )}`,
			);
		}
		return;
	}
	let inRepository = root[0];
	if ( opts.init && !inRepository ) {
		inRepository = ( await git( directory, "init", "--quiet" ) )?.[0] ?? false;
		console.log(
			inRepository ? "+ git init" : `\n${t( "git init failed.", "git init się nie udał." )}`,
		);
	} else if ( opts.init ) {
		console.log(
			`= git init  (${t( "already in a repository", "już jest w repozytorium" )})`,
		);
	}
	if ( !opts.hooks || !inRepository ) return;
	const topLevel = ( await git( directory, "rev-parse", "--show-toplevel" ) )?.[1];
	const isTopLevel = ( await Deno.realPath( directory ) )
		=== ( topLevel === undefined ? "" : await Deno.realPath( topLevel ).catch( () => "" ) );
	if (
		isTopLevel
		&& ( await git( directory, "config", "core.hooksPath", ".githooks" ) )?.[0]
	) {
		console.log( "+ git config core.hooksPath .githooks" );
	} else {
		console.log(
			`\n${t( "Turn on the hook in the main folder of the repository:", "Włącz strażnika w głównym folderze repozytorium:" )}\n    git config core.hooksPath .githooks`,
		);
	}
}

function printMissing(
	[ file, content ]: ExistingDenoJson,
	wanted: DenoJson,
	t: ( en: string, pl: string ) => string,
): void {
	const printAdd = (
		section: keyof DenoJson,
		lines: readonly string[],
		topLevel = false,
	): void => {
		const header = topLevel ? t( `Add to ${file}:`, `Dopisz do ${file}:` ) : t(
			`Add to "${section}" in ${file}:`,
			`Dopisz do „${section}” w ${file}:`,
		);
		console.log( `\n${header}` );
		for ( const line of lines ) console.log( `    ${line},` );
	};

	for ( const key of [ "links", "exclude" ] as const ) {
		const missing = ( wanted[key] ?? [] ).filter(
			( path ) => !content[key]?.includes( path ),
		);
		if ( missing.length > 0 ) {
			printAdd(
				key,
				missing.map( ( path ) => JSON.stringify( path ) ),
			);
		}
	}
	for ( const key of [ "nodeModulesDir", "vendor" ] as const ) {
		const value = wanted[key];
		if ( value !== undefined && content[key] === undefined ) {
			printAdd( key, [ `${JSON.stringify( key )}: ${JSON.stringify( value )}` ], true );
		}
	}
	for (
		const section of [
			"tasks",
			"imports",
			"compilerOptions",
			"fmt",
		] as const
	) {
		const present = content[section] ?? {};
		const missing = Object.entries( wanted[section] ).filter(
			( [ key ] ) => !Object.hasOwn( present, key ),
		);
		if ( missing.length === 0 ) continue;
		printAdd(
			section,
			missing.map(
				( [ key, value ] ) => `${JSON.stringify( key )}: ${JSON.stringify( value )}`,
			),
		);
	}
}

export const runInitJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const flags = pickedFlags( prepared );
	const pageName = stringOption( prepared, "target" ) ?? cliArgs( prepared )[0] ?? "index";
	const repoName = stringOption( prepared, SubInitFlag.RepoName );
	const pageLang = stringOption( prepared, SubInitFlag.PageLang ) ?? "en-GB";

	const plan = {
		pageName,
		repoName,
		pageLang,
		vscodeExtensions: !flags.has( SubInitFlag.NoTipVsCode ),
		types: !flags.has( SubInitFlag.NoTypes ),
		git: !flags.has( SubInitFlag.NoGit ),
		gitAttributes: !flags.has( SubInitFlag.NoGitAttr ),
		gitIgnore: !flags.has( SubInitFlag.NoGitIgnore ),
		gitHooks: !flags.has( SubInitFlag.NoGitHookPreCommit ),
		vendor: flags.has( SubInitFlag.KeepVendor ),
	};

	if ( prepared.dryRun ) {
		printDryRun( "init", prepared, plan );
		return;
	}

	const targetDir = repoName ? `${Deno.cwd()}/${repoName}` : Deno.cwd();
	const wanted = denoJson( localPackage( targetDir ), plan.vendor, plan.types );
	const existing = await projectDenoJson( targetDir );

	const files: (readonly [ path: string, content: string ])[] = [
		[ "ConfigTSXWEB.toml", configToml( pageName, pageLang, plan.types ) ],
		[ "start.ts", START_TS ],
		[ "web/routes/index.tsx", index ],
		[ "web/assets/styles.css", style ],
	];
	if ( existing === null ) files.unshift( [ "deno.jsonc", `${JSON.stringify( wanted, null, "\t" )}\n` ] );
	if ( plan.vscodeExtensions ) {
		files.push( [ ".vscode/extensions.json", extensions ] );
		// deno.config wskazuje plik konfiguracji projektu: istniejący deno.json albo deno.jsonc (nowy tworzy init)
		files.push( [ ".vscode/settings.json", vscodeSettings.replace( '"deno.config": "./deno.jsonc"', `"deno.config": "./${existing?.[0] ?? "deno.jsonc"}"` ) ] );
	}
	if ( plan.types ) {
		files.push( [ "tsconfig.json", tsconfig ] );
		for ( const file of TYPE_FILES ) files.push( [ `types/${file}`, await readTypeFile( file ) ] );
	}
	if ( plan.gitAttributes ) files.push( [ ".gitattributes", gitattributes ] );
	if ( plan.gitIgnore ) files.push( [ ".gitignore", gitignore ] );
	if ( plan.gitHooks ) files.push( [ ".githooks/pre-commit", preCommit() ] );

	console.log();
	const createdLabel = t( "+ created   ", "+ utworzono " );
	const unchangedLabel = t( "= unchanged ", "= bez zmian " );
	for ( const [ path, content ] of files ) {
		console.log(
			`${( await writeNew( targetDir, path, content ) ) ? createdLabel : unchangedLabel} ${path}`,
		);
	}
	if ( plan.gitHooks && Deno.build.os !== "windows" ) {
		await Deno.chmod( `${targetDir}/.githooks/pre-commit`, 0o755 );
	}
	await setUpGit( targetDir, { init: plan.git, hooks: plan.gitHooks }, t );
	if ( existing !== null ) printMissing( existing, wanted, t );
	console.log(
		`\n${t( "To start:", "Uruchomienie:" )}\n${repoName ? `    cd ${repoName}\n` : ""}    deno task dev`,
	);
};
