/**
 * @project-metadata
 * @path ./infra/deno/config/config-msg.ts
 * @module infra/deno/config/config-msg
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Konfiguracja komunikatów, poradników i opcji ekranu TUI.
 */

import { type DialogBundle, DialogRegistry } from "../core/cmd-dialog.ts";

export enum Lang {
	En = "en",
	Pl = "pl",
}

export const ALT_SCREEN = false;
export const ECHO_CHOICES = true;

const enBundle: DialogBundle<Lang> = {
	selectLangLabel: "Select CLI language / Wybierz język CLI",
	selectLangOptions: [
		{ label: "English", value: Lang.En, hint: Lang.En },
		{ label: "Polski", value: Lang.Pl, hint: Lang.Pl },
	],
	selectCommandLabel: "Select command",
	boolFlagsLabel: "options (flags)",
	guide: {
		title: "FULL CLI GUIDE",
		usagePrefix: "Usage",
		usagePattern: "deno run -A mod.ts [command] [options]",
		globalFlagsHeading: "Global flags",
		commandsHeading: "Commands",
		optionsHeading: "Options",
		subcommandsHeading: "Subcommands",
		aliasesLabel: "aliases",
		requiredLabel: "required",
		globalFlags: [
			{ flag: "--ui", describe: "Starts interactive TUI" },
			{ flag: "--dry-run", describe: "Sandbox mode without changes" },
			{
				flag: "-h, --help",
				describe: "Help for the given command (or full guide without command)",
			},
			{ flag: "-v, --version", describe: "Version of the tsx-web in use, its source (disk with links, or JSR) and, for disk, the commit (short hash, date)" },
			{ flag: "--lang <en|pl>", describe: "CLI language" },
		],
	},
};

const plBundle: DialogBundle<Lang> = {
	selectLangLabel: "Select CLI language / Wybierz język CLI",
	selectLangOptions: [
		{ label: "English", value: Lang.En, hint: Lang.En },
		{ label: "Polski", value: Lang.Pl, hint: Lang.Pl },
	],
	selectCommandLabel: "Wybierz komendę",
	boolFlagsLabel: "opcje (flagi)",
	guide: {
		title: "PEŁNY PORADNIK CLI",
		usagePrefix: "Użycie",
		usagePattern: "deno run -A mod.ts [komenda] [opcje]",
		globalFlagsHeading: "Flagi globalne",
		commandsHeading: "Komendy",
		optionsHeading: "Opcje",
		subcommandsHeading: "Podkomendy",
		aliasesLabel: "aliasy",
		requiredLabel: "wymagane",
		globalFlags: [
			{ flag: "--ui", describe: "Uruchamia interaktywny TUI" },
			{ flag: "--dry-run", describe: "Tryb piaskownicy bez zmian" },
			{
				flag: "-h, --help",
				describe: "Pomoc dla podanej komendy (lub pełny poradnik bez komendy)",
			},
			{ flag: "-v, --version", describe: "Wersja użytej paczki tsx-web, jej źródło (dysk przy links albo JSR) i dla dysku commit (skrót, data)" },
			{ flag: "--lang <en|pl>", describe: "Język CLI" },
		],
	},
};

export const dialogs = new DialogRegistry<Lang>( Lang.En, {
	altScreen: ALT_SCREEN,
	echoChoices: ECHO_CHOICES,
} ).registerAll( {
	[Lang.En]: enBundle,
	[Lang.Pl]: plBundle,
} );
