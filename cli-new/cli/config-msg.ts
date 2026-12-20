// cli/config-msg.ts
/**
 * @project-metadata
 * @module cli/config-msg
 * @description Konfiguracja komunikatów, poradników i opcji ekranu TUI.
 */

import { type DialogBundle, DialogRegistry } from "./cmd/cmd-dialog.ts";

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
			{ flag: "--lang <en|pl>", describe: "Język CLI" },
		],
	},
};

export const dialogs = new DialogRegistry<Lang>(Lang.En, {
	altScreen: ALT_SCREEN,
	echoChoices: ECHO_CHOICES,
}).registerAll({
	[Lang.En]: enBundle,
	[Lang.Pl]: plBundle,
});
