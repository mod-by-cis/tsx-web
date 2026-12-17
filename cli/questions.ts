// @project-metadata
// Path: cli/questions.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { type Komunikat, wDwochJezykach } from "../core/common/messages.ts";

/** Ustawienia nowego projektu, o które pyta `init`. */
export interface Ustawienia {
	readonly tytul: string;
	readonly jezyk: string;
	/** "loader without node" zamiast @deno/loader (core/engine/loader-select.ts) */
	readonly bezNode: boolean;
	/** kolorowanie kodu: Tec i highlight.js */
	readonly tec: boolean;
	/** wzory: Tex i KaTeX */
	readonly tex: boolean;
	/** .vscode/extensions.json z polecanymi rozszerzeniami VS Code */
	readonly rozszerzenia: boolean;
	/** types/ (deklaracje typów) i tsconfig.json dla edytora */
	readonly typy: boolean;
}

/** Pyta o ustawienia; Enter wybiera wartość domyślną. Bez terminala (np. w CI) zostają same domyślne. */
export function zapytaj( domyslnyTytul: string ): Ustawienia {
	const tytul = odpowiedz( [ "Page title", "Tytuł strony" ], domyslnyTytul );
	const jezyk = odpowiedz( [ "Page language code, e.g. en-GB, pl", "Kod języka strony, np. en-GB, pl" ], "pl" );
	const bezNode = takNie( [
		"Run entirely without Node? Requires TypeScript 7, e.g. from its VS Code extension.",
		"Całkowicie bez Node? Wymaga TypeScriptu 7, np. z jego rozszerzenia VS Code.",
	] );
	// bez Node program TypeScript bierze się domyślnie z polecanego rozszerzenia, więc tu podpowiedzią jest „tak”
	const rozszerzenia = takNie( [
		"Add .vscode/extensions.json recommending the TypeScript 7 extension?",
		"Dodać .vscode/extensions.json, który poleca rozszerzenie TypeScript 7?",
	], bezNode ? "t" : "n" );
	const tec = takNie( [ "Add Tec (code colouring, highlight.js)?", "Dodać Tec (kolorowanie kodu, highlight.js)?" ] );
	const tex = takNie( [ "Add Tex (formulae, KaTeX)?", "Dodać Tex (wzory, KaTeX)?" ] );
	const typy = takNie( [
		"Add types/ (Deno or Ende, Preact, signals) and tsconfig.json for the editor?",
		"Dodać types/ (Deno lub Ende, Preact, sygnały) i tsconfig.json dla edytora?",
	] );
	return { tytul, jezyk, bezNode, rozszerzenia, tec, tex, typy };
}

/** Wypisuje pytanie w dwóch językach i czyta odpowiedź z osobnego wiersza; Enter zostawia `domyslna`. */
function odpowiedz( pytanie: Komunikat, domyslna: string ): string {
	console.log( `\n${wDwochJezykach( pytanie )}` );
	return prompt( `    Enter = ${domyslna}:` )?.trim() || domyslna;
}

/** Jedna litera w obu językach: „t” to [t]rue i [t]ak, „n” to [n]o i [n]ie. Angielskie „y” (yes) też znaczy tak. */
const takNie = ( [ en, pl ]: Komunikat, domyslna: "t" | "n" = "n" ): boolean =>
	/^[ty]/i.test(
		odpowiedz( [ `${en}  [t]rue or [y]es; [n]o`, `${pl}  [t]ak; [n]ie` ], domyslna ),
	);
