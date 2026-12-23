/**
 * @project-metadata
 * @path ./infra/deno/config/config-reg.ts
 * @module infra/deno/config/config-reg
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Domenowa rejestracja komend, podkomend i flag CLI.
 */

import { CommandRegistry, type FlagSpec, type SubcommandSpec } from "../core/cmd-reg.ts";
import { dialogs, Lang } from "./config-msg.ts";

export { Lang };

export enum RootFlag {
	Lang = "--lang <en|pl>",
}

export enum Cmd {
	Init = "init",
	Outdated = "outdated",
	Libs = "libs",
	New = "new",
	Routes = "routes",
	Doctor = "doctor",
	FixTypes = "fix-types",
	CheckRemap = "check-remap",
	FixRemap = "fix-remap",
	List = "list",
	Stop = "stop",
}

export enum SubInit {
	PageName = "<page-name>",
}

export enum SubInitFlag {
	PageLang = "--page-lang <lang-page>",
	RepoName = "--repo <repo-name>",
	NoTipVsCode = "--no-tip-vscode",
	NoTypes = "--no-types",
	NoGit = "--no-git",
	NoGitAttr = "--no-git-attr",
	NoGitIgnore = "--no-git-ignore",
	NoGitHookPreCommit = "--no-git-hook-pre-commit",
	KeepVendor = "--keep-vendor",
}

export enum SubLibs {
	Lib = "<lib-name>",
}

export enum SubNew {
	Page = "page <path-name>",
	Hydration = "hydration <path-name>",
	Element = "element <path-name>",
	Fragment = "fragment <path-name>",
	Layout = "layout <path-name>",
	State = "state <path-name>",
}

export enum SubNewFlag {
	NoCss = "--no-css",
}

export enum SubStop {
	All = "all",
	Port = "<port-number>",
}

const pick = <T>( lang: Lang, map: Record<Lang, T> ): T => map[lang];

const subNewFlags: Record<SubNewFlag, FlagSpec<Lang>> = {
	[SubNewFlag.NoCss]: {
		onPresent: false,
		defaultValue: true,
		describe: ( lang ) =>
			pick( lang, {
				[Lang.En]: "Do not create a companion .css file",
				[Lang.Pl]: "nie tworzy powiązanego pliku .css",
			} ),
	},
};

const subNewSpecs = {} as Record<SubNew, SubcommandSpec<Lang>>;
for ( const entry of Object.values( SubNew ) ) {
	subNewSpecs[entry] = {
		acceptsValue: true,
		required: true,
		value: { kind: "path", required: true },
		describe: ( lang ) =>
			pick( lang, {
				[Lang.En]: `creates ${entry}`,
				[Lang.Pl]: `tworzy ${entry}`,
			} ),
	};
}

export const registry = new CommandRegistry( Cmd, [ Lang.En, Lang.Pl ] )
	.registerGuideLabels( {
		[Lang.En]: dialogs.getGuide( Lang.En ),
		[Lang.Pl]: dialogs.getGuide( Lang.Pl ),
	} )
	.registerRootFlags( {
		enum: RootFlag,
		specs: {
			[RootFlag.Lang]: {
				value: {
					kind: "string",
					defaultValue: Lang.En,
					allowedValues: [ Lang.En, Lang.Pl ],
				},
				describe: ( lang ) =>
					pick( lang, {
						[Lang.En]: "CLI language (en, pl)",
						[Lang.Pl]: "Język CLI (en, pl)",
					} ),
			},
		},
	} )
	.register( {
		[Cmd.Init]: {
			syntax: ( lang ) =>
				pick( lang, {
					[Lang.En]: "init <page-name> [options]",
					[Lang.Pl]: "init <nazwa strony głównej> [opcje]",
				} ),
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "creates a new project (interactively or with flags)",
					[Lang.Pl]: "tworzy nowy projekt (interaktywnie lub z flagami)",
				} ),
			subcommands: {
				enum: SubInit,
				specs: {
					[SubInit.PageName]: {
						acceptsValue: true,
						required: true,
						value: { kind: "string" },
						syntax: ( lang ) =>
							pick( lang, {
								[Lang.En]: "<page-name>",
								[Lang.Pl]: "<nazwa strony głównej>",
							} ),
						describe: ( lang ) =>
							pick( lang, {
								[Lang.En]: "Home page name",
								[Lang.Pl]: "nazwa głównej strony",
							} ),
						flags: {
							enum: SubInitFlag,
							specs: {
								[SubInitFlag.PageLang]: {
									value: { kind: "string", defaultValue: "en-GB" },
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "Page language code, e.g. en-GB, pl",
											[Lang.Pl]: "kod języka strony, np. en-GB, pl",
										} ),
								},
								[SubInitFlag.RepoName]: {
									value: { kind: "string" },
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "Repository name – if not provided, in current folder",
											[Lang.Pl]: "nazwa repozytorium - jeśli nie podana, w obecnym folderze",
										} ),
								},
								[SubInitFlag.NoTipVsCode]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "Do not add `./.vscode/extensions.json` and `./.vscode/settings.json`",
											[Lang.Pl]: "nie dodawaj `./.vscode/extensions.json` i `./.vscode/settings.json`",
										} ),
								},
								[SubInitFlag.NoTypes]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "do not add type definitions and `./tsconfig.json`",
											[Lang.Pl]: "nie dodawaj definicji typów i `./tsconfig.json`",
										} ),
								},
								[SubInitFlag.NoGit]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "do not initialise Git `./.git`",
											[Lang.Pl]: "nie inicjalizuj Git `./.git`",
										} ),
								},
								[SubInitFlag.NoGitAttr]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "do not add `./.gitattributes`",
											[Lang.Pl]: "nie dodawaj `./.gitattributes`",
										} ),
								},
								[SubInitFlag.NoGitIgnore]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "do not add `./.gitignore`",
											[Lang.Pl]: "nie dodawaj `./.gitignore`",
										} ),
								},
								[SubInitFlag.NoGitHookPreCommit]: {
									onPresent: false,
									defaultValue: true,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "do not add `./.githooks/pre-commit`",
											[Lang.Pl]: "nie dodawaj `./.githooks/pre-commit`",
										} ),
								},
								[SubInitFlag.KeepVendor]: {
									onPresent: true,
									defaultValue: false,
									describe: ( lang ) =>
										pick( lang, {
											[Lang.En]: "keep downloaded modules in `./vendor/**`",
											[Lang.Pl]: "trzymaj pobrane moduły w `./vendor/**`",
										} ),
								},
							},
						},
					},
				},
			},
		},
		[Cmd.Outdated]: {
			aliases: [ "old" ],
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Shows libraries that have a newer version.",
					[Lang.Pl]: "pokazuje biblioteki, które mają nowszą wersję",
				} ),
		},
		[Cmd.Libs]: {
			syntax: ( lang ) =>
				pick( lang, {
					[Lang.En]: "libs, libs <lib-name>",
					[Lang.Pl]: "libs, libs <nazwa biblioteki>",
				} ),
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Lists libraries in the tsx-web set.",
					[Lang.Pl]: "wypisuje biblioteki z zestawu tsx-web.",
				} ),
			subcommands: {
				enum: SubLibs,
				specs: {
					[SubLibs.Lib]: {
						acceptsValue: true,
						value: { kind: "string" },
						syntax: ( lang ) =>
							pick( lang, {
								[Lang.En]: "<lib-name>",
								[Lang.Pl]: "<nazwa biblioteki>",
							} ),
						describe: ( lang ) =>
							pick( lang, {
								[Lang.En]: "Inspect a specific library from the set",
								[Lang.Pl]: "pokazuje szczegóły wybranej biblioteki z zestawu",
							} ),
					},
				},
			},
		},
		[Cmd.New]: {
			syntax: ( lang ) =>
				pick( lang, {
					[Lang.En]: "new [file type] <path-name> [options]",
					[Lang.Pl]: "new [typ pliku] <path-name> [opcje]",
				} ),
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Creates a file with the right ending and a code skeleton.",
					[Lang.Pl]: "tworzy plik z dobrą końcówką i szkieletem kodu",
				} ),
			flags: { enum: SubNewFlag, specs: subNewFlags },
			subcommands: { enum: SubNew, specs: subNewSpecs },
		},
		[Cmd.Routes]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Prints the page map.",
					[Lang.Pl]: "wypisuje mapę stron.",
				} ),
		},
		[Cmd.Doctor]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Runs all checks without starting the server.",
					[Lang.Pl]: "robi wszystkie sprawdzenia bez uruchamiania serwera.",
				} ),
		},
		[Cmd.FixTypes]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Refreshes types/ with package type files.",
					[Lang.Pl]: "odświeża types/ plikami typów z paczki.",
				} ),
		},
		[Cmd.CheckRemap]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Compares deno.jsonc or deno.json with tsx-web list.",
					[Lang.Pl]: "porównuje deno.jsonc lub deno.json ze spisem tsx-web.",
				} ),
		},
		[Cmd.FixRemap]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Adds and corrects entries in deno.jsonc or deno.json.",
					[Lang.Pl]: "dopisuje i poprawia wiersze w deno.jsonc lub deno.json.",
				} ),
		},
		[Cmd.List]: {
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Shows running TSX-WEB servers.",
					[Lang.Pl]: "pokazuje działające serwery TSX-WEB.",
				} ),
		},
		[Cmd.Stop]: {
			syntax: ( lang ) =>
				pick( lang, {
					[Lang.En]: "stop <all | <port-number>>",
					[Lang.Pl]: "stop <all | numer portu>",
				} ),
			describe: ( lang ) =>
				pick( lang, {
					[Lang.En]: "Stops running server(s).",
					[Lang.Pl]: "zatrzymuje serwer(y).",
				} ),
			subcommands: {
				enum: SubStop,
				specs: {
					[SubStop.All]: {
						value: {
							kind: "string",
							allowedValues: [ "all" ],
							defaultValue: "all",
						},
						describe: ( lang ) =>
							pick( lang, {
								[Lang.En]: "stops all running servers",
								[Lang.Pl]: "zatrzymuje wszystkie działające serwery",
							} ),
					},
					[SubStop.Port]: {
						acceptsValue: true,
						value: { kind: "number", pattern: /^\d{1,5}$/ },
						syntax: ( lang ) =>
							pick( lang, {
								[Lang.En]: "<port-number>",
								[Lang.Pl]: "<numer portu>",
							} ),
						describe: ( lang ) =>
							pick( lang, {
								[Lang.En]: "stops the server on the given port",
								[Lang.Pl]: "zatrzymuje serwer na podanym porcie",
							} ),
					},
				},
			},
		},
	} );
