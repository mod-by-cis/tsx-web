/**
 * @project-metadata
 * @path ./cli/deno-old/init/questions.ts
 * @module cli/deno-old/init/questions
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { type BilingualMessage, formatBilingual } from "../bilingual.ts";

/** Ustawienia nowego projektu, o które pyta `init`. */
export interface InitSettings {
	readonly title: string;
	readonly language: string;
	/** "loader without node" zamiast @deno/loader (core/loader/select.ts) */
	readonly withoutNode: boolean;
	/** .vscode/extensions.json z polecanymi rozszerzeniami VS Code */
	readonly extensions: boolean;
	/** types/ (deklaracje typów) i tsconfig.json dla edytora */
	readonly types: boolean;
	/** `git init`, jeśli folder nie jest jeszcze w repozytorium */
	readonly git: boolean;
	/** .gitattributes */
	readonly gitAttributes: boolean;
	/** .gitignore */
	readonly gitIgnore: boolean;
	/** .githooks/pre-commit: deno fmt, deno lint, a bez Node także zakaz npm: i node: */
	readonly gitHooks: boolean;
	/** "vendor": true w deno.json: kopie pobranych modułów w folderze vendor/ */
	readonly vendor: boolean;
}

/** Pyta o ustawienia; Enter wybiera wartość domyślną. Bez terminala (np. w CI) zostają same domyślne. */
export function askSettings( defaultTitle: string ): InitSettings {
	const title = ask( [ "Page title", "Tytuł strony" ], defaultTitle );
	const language = ask(
		[ "Page language code, e.g. en-GB, pl", "Kod języka strony, np. en-GB, pl" ],
		"pl",
	);
	const withoutNode = yesNo(
		[
			"Run entirely without Node and npm? Requires TypeScript 7, e.g. from its VS Code extension.",
			"Całkowicie bez Node i npm? Wymaga TypeScriptu 7, np. z jego rozszerzenia VS Code.",
		],
		"t",
	);
	// bez Node program TypeScript bierze się domyślnie z polecanego rozszerzenia, więc tu podpowiedzią jest „tak”
	const extensions = yesNo(
		[
			"Add .vscode/extensions.json recommending the TypeScript 7 extension?",
			"Dodać .vscode/extensions.json, który poleca rozszerzenie TypeScript 7?",
		],
		withoutNode ? "t" : "n",
	);
	const types = yesNo( [
		"Add types/ (Deno or Ende, Preact, signals) and tsconfig.json for the editor?",
		"Dodać types/ (Deno lub Ende, Preact, sygnały) i tsconfig.json dla edytora?",
	] );
	const git = yesNo(
		[
			"Initialise a Git repository (git init)?",
			"Zainicjować repozytorium Git (git init)?",
		],
		"t",
	);
	const gitAttributes = yesNo(
		[ "Add .gitattributes?", "Dodać .gitattributes?" ],
		"t",
	);
	const gitIgnore = yesNo( [ "Add .gitignore?", "Dodać .gitignore?" ], "t" );
	const gitHooks = yesNo(
		[
			"Add .githooks/pre-commit, a check run before every commit (deno fmt, deno lint)?",
			"Dodać .githooks/pre-commit, czyli sprawdzenie przed każdym commitem (deno fmt, deno lint)?",
		],
		"t",
	);
	const vendor = yesNo( [
		'Keep copies of downloaded modules in vendor/ ("vendor": true in deno.json(c))?',
		"Trzymać kopie pobranych modułów w vendor/ („vendor”: true w deno.json(c))?",
	] );
	return {
		title,
		language,
		withoutNode,
		extensions,
		types,
		git,
		gitAttributes,
		gitIgnore,
		gitHooks,
		vendor,
	};
}

/** Wypisuje pytanie w dwóch językach i czyta odpowiedź z osobnego wiersza; Enter zostawia `defaultValue`. */
function ask( question: BilingualMessage, defaultValue: string ): string {
	console.log( `\n${formatBilingual( question )}` );
	return prompt( `    Enter = ${defaultValue}:` )?.trim() || defaultValue;
}

/** Jedna litera w obu językach: „t” to [t]rue i [t]ak, „n” to [n]o i [n]ie. Angielskie „y” (yes) też znaczy tak. */
const yesNo = (
	[ en, pl ]: BilingualMessage,
	defaultValue: "t" | "n" = "n",
): boolean =>
	/^[ty]/i.test(
		ask( [ `${en}  [t]rue or [y]es; [n]o`, `${pl}  [t]ak; [n]ie` ], defaultValue ),
	);
