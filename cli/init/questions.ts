// @project-metadata
// Path: cli/init/questions.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { type BilingualMessage, formatBilingual } from "../bilingual.ts";

/** Ustawienia nowego projektu, o które pyta `init`. */
export interface Ustawienia {
	readonly tytul: string;
	readonly jezyk: string;
	/** "loader without node" zamiast @deno/loader (core/loader/select.ts) */
	readonly bezNode: boolean;
	/** .vscode/extensions.json z polecanymi rozszerzeniami VS Code */
	readonly rozszerzenia: boolean;
	/** types/ (deklaracje typów) i tsconfig.json dla edytora */
	readonly typy: boolean;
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
export function zapytaj( domyslnyTytul: string ): Ustawienia {
	const tytul = odpowiedz( [ "Page title", "Tytuł strony" ], domyslnyTytul );
	const jezyk = odpowiedz( [ "Page language code, e.g. en-GB, pl", "Kod języka strony, np. en-GB, pl" ], "pl" );
	const bezNode = takNie( [
		"Run entirely without Node and npm? Requires TypeScript 7, e.g. from its VS Code extension.",
		"Całkowicie bez Node i npm? Wymaga TypeScriptu 7, np. z jego rozszerzenia VS Code.",
	], "t" );
	// bez Node program TypeScript bierze się domyślnie z polecanego rozszerzenia, więc tu podpowiedzią jest „tak”
	const rozszerzenia = takNie( [
		"Add .vscode/extensions.json recommending the TypeScript 7 extension?",
		"Dodać .vscode/extensions.json, który poleca rozszerzenie TypeScript 7?",
	], bezNode ? "t" : "n" );
	const typy = takNie( [
		"Add types/ (Deno or Ende, Preact, signals) and tsconfig.json for the editor?",
		"Dodać types/ (Deno lub Ende, Preact, sygnały) i tsconfig.json dla edytora?",
	] );
	const git = takNie( [ "Initialise a Git repository (git init)?", "Zainicjować repozytorium Git (git init)?" ], "t" );
	const gitAttributes = takNie( [ "Add .gitattributes?", "Dodać .gitattributes?" ], "t" );
	const gitIgnore = takNie( [ "Add .gitignore?", "Dodać .gitignore?" ], "t" );
	const gitHooks = takNie( [
		"Add .githooks/pre-commit, a check run before every commit (deno fmt, deno lint)?",
		"Dodać .githooks/pre-commit, czyli sprawdzenie przed każdym commitem (deno fmt, deno lint)?",
	], "t" );
	const vendor = takNie( [
		'Keep copies of downloaded modules in vendor/ ("vendor": true in deno.json)?',
		"Trzymać kopie pobranych modułów w vendor/ („vendor”: true w deno.json)?",
	] );
	return { tytul, jezyk, bezNode, rozszerzenia, typy, git, gitAttributes, gitIgnore, gitHooks, vendor };
}

/** Wypisuje pytanie w dwóch językach i czyta odpowiedź z osobnego wiersza; Enter zostawia `domyslna`. */
function odpowiedz( pytanie: BilingualMessage, domyslna: string ): string {
	console.log( `\n${formatBilingual( pytanie )}` );
	return prompt( `    Enter = ${domyslna}:` )?.trim() || domyslna;
}

/** Jedna litera w obu językach: „t” to [t]rue i [t]ak, „n” to [n]o i [n]ie. Angielskie „y” (yes) też znaczy tak. */
const takNie = ( [ en, pl ]: BilingualMessage, domyslna: "t" | "n" = "n" ): boolean =>
	/^[ty]/i.test(
		odpowiedz( [ `${en}  [t]rue or [y]es; [n]o`, `${pl}  [t]ak; [n]ie` ], domyslna ),
	);
