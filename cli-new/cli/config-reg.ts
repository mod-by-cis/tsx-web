// cli/config-reg.ts
/**
 * @project-metadata
 * @module cli/config-reg
 * @description Domenowa rejestracja komend, podkomend i flag CLI.
 */

import {
	CommandRegistry,
	type FlagSpec,
	type SubcommandSpec,
} from "./cmd/cmd-reg.ts";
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
}

export enum SubNewFlag {
	NoCss = "--no-css",
}

export enum SubStop {
	All = "all",
	Port = "<port-number>",
}

const pick = <T>(lang: Lang, map: Record<Lang, T>): T => map[lang];

const subNewFlags: Record<SubNewFlag, FlagSpec<Lang>> = {
	[SubNewFlag.NoCss]: {
		onPresent: false,
		defaultValue: true,
		describe: (lang: Lang) =>
			pick(lang, {
				[Lang.En]: "Do not create a companion .css file",
				[Lang.Pl]: "nie tworzy powiązanego pliku .css",
			}),
	},
};

const subNewSpecs = {} as Record<SubNew, SubcommandSpec<Lang>>;
for (const entry of Object.values(SubNew)) {
	subNewSpecs[entry] = {
		acceptsValue: true,
		required: true,
		value: { kind: "path", required: true },
		describe: (lang: Lang) =>
			pick(lang, {
				[Lang.En]: `creates ${entry}`,
				[Lang.Pl]: `tworzy ${entry}`,
			}),
	};
}

export const registry = new CommandRegistry(Cmd, [Lang.En, Lang.Pl])
	.registerGuideLabels({
		[Lang.En]: dialogs.getGuide(Lang.En),
		[Lang.Pl]: dialogs.getGuide(Lang.Pl),
	})
	.registerRootFlags({
		enum: RootFlag,
		specs: {
			[RootFlag.Lang]: {
				value: {
					kind: "string",
					defaultValue: Lang.En,
					allowedValues: [Lang.En, Lang.Pl],
				},
				describe: (lang: Lang) =>
					pick(lang, {
						[Lang.En]: "CLI language (en, pl)",
						[Lang.Pl]: "Język CLI (en, pl)",
					}),
			},
		},
	})
	.register({
		[Cmd.Init]: {
			syntax: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "init <page-name> [options]",
					[Lang.Pl]: "init <nazwa strony głównej> [opcje]",
				}),
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "creates a new project (interactively or with flags)",
					[Lang.Pl]: "tworzy nowy projekt (interaktywnie lub z flagami)",
				}),
			subcommands: {
				enum: SubInit,
				specs: {
					[SubInit.PageName]: {
						acceptsValue: true,
						required: true,
						value: { kind: "string" },
						syntax: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "<page-name>",
								[Lang.Pl]: "<nazwa strony głównej>",
							}),
						describe: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "Home page name",
								[Lang.Pl]: "nazwa głównej strony",
							}),
						flags: {
							enum: SubInitFlag,
							specs: {
								[SubInitFlag.PageLang]: {
									value: {
										kind: "string",
										defaultValue: "en-GB",
									},
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "Page language code, e.g. en-GB, pl",
											[Lang.Pl]: "kod języka strony, np. en-GB, pl",
										}),
								},
								[SubInitFlag.RepoName]: {
									value: {
										kind: "string",
										defaultValue: undefined,
									},
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]:
												"Repository name – if not provided, the project will be created in the current directory.",
											[Lang.Pl]:
												"nazwa repozytorium - jeśli nie podana projekt utworzony zostanie w obecnym folderze",
										}),
								},
								[SubInitFlag.NoTipVsCode]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "Do not add `./.vscode/extensions.json`",
											[Lang.Pl]: "nie dodawaj `./.vscode/extensions.json`",
										}),
								},
								[SubInitFlag.NoTypes]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]:
												"do not add type definitions ./types/**.*.d.ts and `./tsconfig.json`.",
											[Lang.Pl]:
												"nie dodawaj definicji typów ./types/**.*.d.ts i `./tsconfig.json`.",
										}),
								},
								[SubInitFlag.NoGit]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "do not initialise a Git repository `./.git`.",
											[Lang.Pl]: "nie inicjalizuj repozytorium Git `./.git`.",
										}),
								},
								[SubInitFlag.NoGitAttr]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "do not add `./.gitattributes`.",
											[Lang.Pl]: "nie dodawaj `./.gitattributes`.",
										}),
								},
								[SubInitFlag.NoGitIgnore]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "do not add `./.gitignore`",
											[Lang.Pl]: "nie dodawaj `./.gitignore`",
										}),
								},
								[SubInitFlag.NoGitHookPreCommit]: {
									onPresent: false,
									defaultValue: true,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "do not add `./.githooks/pre-commit`.",
											[Lang.Pl]: "nie dodawaj `./.githooks/pre-commit`.",
										}),
								},
								[SubInitFlag.KeepVendor]: {
									onPresent: true,
									defaultValue: false,
									describe: (lang: Lang) =>
										pick(lang, {
											[Lang.En]: "keep downloaded modules in `./vendor/**`",
											[Lang.Pl]: "trzymaj pobrane moduły w `./vendor/**`",
										}),
								},
							},
						},
					},
				},
			},
		},
		[Cmd.Outdated]: {
			aliases: ["old"],
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "Shows libraries that have a newer version.",
					[Lang.Pl]: "pokazuje biblioteki, które mają nowszą wersję",
				}),
		},
		[Cmd.Libs]: {
			syntax: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "libs, libs <lib-name>",
					[Lang.Pl]: "libs, libs <nazwa biblioteki>",
				}),
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"Lists the libraries in the tsx-web set: what can be imported from them, with a description and a ready import line.",
					[Lang.Pl]:
						"wypisuje biblioteki z zestawu tsx-web: co z nich można zaimportować, z opisem i gotową linią importu.",
				}),
			subcommands: {
				enum: SubLibs,
				specs: {
					[SubLibs.Lib]: {
						acceptsValue: true,
						value: { kind: "string" },
						syntax: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "<lib-name>",
								[Lang.Pl]: "<nazwa biblioteki>",
							}),
						describe: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "Inspect a specific library from the set",
								[Lang.Pl]: "pokazuje szczegóły wybranej biblioteki z zestawu",
							}),
					},
				},
			},
		},
		[Cmd.New]: {
			syntax: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "new [file type] <path-name> [options]",
					[Lang.Pl]: "new [typ pliku] <path-name> [opcje]",
				}),
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "Creates a file with the right ending and a code skeleton:",
					[Lang.Pl]: "tworzy plik z dobrą końcówką i szkieletem kodu",
				}),
			flags: {
				enum: SubNewFlag,
				specs: subNewFlags,
			},
			subcommands: {
				enum: SubNew,
				specs: subNewSpecs,
			},
		},
		[Cmd.Routes]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"run in the project folder, prints the page map: address, title (in brackets: the default from ConfigTSXWEB.toml), guide, the _layout.tsx frames and the _state.ts files that cover the page. It loads pages like the server, but opens no port.",
					[Lang.Pl]:
						"routes w folderze projektu wypisuje mapę stron: adres, tytuł (w nawiasie domyślny z ConfigTSXWEB.toml), guide, ramy _layout.tsx i pliki _state.ts, które obejmują stronę. Wczytuje strony jak serwer, ale portu nie otwiera.",
				}),
		},
		[Cmd.Doctor]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"run in the project folder, does all checks without starting the server: project files, libraries compared with the list, pages (frames, guide, _state.ts scope), hydrated components (whether the loader turns them into JavaScript) orphan .css files and types/ compared with the package. Each step gets ok, uwaga (warning) or błąd (error); with an error the exit code is 1.",
					[Lang.Pl]:
						"w folderze projektu robi wszystkie sprawdzenia bez uruchamiania serwera: pliki projektu, biblioteki w porównaniu ze spisem, strony (ramy, guide, zasięg _state.ts), komponenty ożywiane (czy loader zamienia je na JavaScript) osierocone pliki .css i types/ w porównaniu z paczką. Każdy krok dostaje ok, uwaga albo błąd; przy błędzie kod wyjścia to 1.",
				}),
		},
		[Cmd.FixTypes]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"refreshes types/ with the package type files: it creates missing ones, replaces different ones (the old version goes to __to_delete/types/) and skips identical ones. Other files in types/ are left alone.",
					[Lang.Pl]:
						"odświeża types/ plikami typów z paczki: brakujący tworzy, inny zastępuje (stara wersja idzie do __to_delete/types/), taki sam pomija. Innych plików w types/ nie dotyka.",
				}),
		},
		[Cmd.CheckRemap]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"compares deno.jsonc or deno.json with the tsx-web library list; it changes nothing.",
					[Lang.Pl]:
						"porównuje deno.jsonc lub deno.json ze spisem bibliotek tsx-web; niczego nie zmienia.",
				}),
		},
		[Cmd.FixRemap]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"adds and corrects the lines from the list in deno.jsonc or deno.json and the names in browser-imports",
					[Lang.Pl]:
						"fix-remap dopisuje i poprawia wiersze ze spisu w deno.jsonc lub deno.json oraz nazwy w browser-imports",
				}),
		},
		[Cmd.List]: {
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"shows the running 🌐️TSX-WEB servers: port, kind, process number and folder.",
					[Lang.Pl]:
						"pokazuje działające serwery 🌐️TSX-WEB: port, rodzaj, numer procesu i folder.",
				}),
		},
		[Cmd.Stop]: {
			syntax: (lang: Lang) =>
				pick(lang, {
					[Lang.En]: "stop <all | <port-number>>",
					[Lang.Pl]: "stop <all | numer portu>",
				}),
			describe: (lang: Lang) =>
				pick(lang, {
					[Lang.En]:
						"stops the server on that port. ('all' or entry); alone stops nothing; it only shows the list.",
					[Lang.Pl]:
						"zatrzymuje serwer na tym porcie ('all' lub podanym); samo stop niczego nie zatrzymuje.",
				}),
			subcommands: {
				enum: SubStop,
				specs: {
					[SubStop.All]: {
						value: {
							kind: "string",
							allowedValues: ["all"],
							defaultValue: "all",
						},
						describe: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "stops all running servers",
								[Lang.Pl]: "zatrzymuje wszystkie działające serwery",
							}),
					},
					[SubStop.Port]: {
						acceptsValue: true,
						value: {
							kind: "number",
							pattern: /^\d{4}$/,
						},
						syntax: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "<port-number>",
								[Lang.Pl]: "<numer portu>",
							}),
						describe: (lang: Lang) =>
							pick(lang, {
								[Lang.En]: "stops the server listening on the given port",
								[Lang.Pl]: "zatrzymuje serwer nasłuchujący na podanym porcie",
							}),
					},
				},
			},
		},
	});
