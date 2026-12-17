// @project-metadata
// Path: cli/questions.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Ustawienia nowego projektu, o które pyta `init`. */
export interface Ustawienia {
	readonly tytul: string;
	readonly jezyk: string;
	/** "loader without node" zamiast @deno/loader (web/loader.ts) */
	readonly bezNode: boolean;
	/** kolorowanie kodu: Tec i highlight.js */
	readonly tec: boolean;
	/** wzory: Tex i KaTeX */
	readonly tex: boolean;
	/** types/deno.d.ts i tsconfig.json dla edytora */
	readonly typy: boolean;
}

/** Pyta o ustawienia; Enter wybiera wartość domyślną. Bez terminala (np. w CI) zostają same domyślne. */
export function zapytaj( domyslnyTytul: string ): Ustawienia {
	return {
		tytul: napis( "Tytuł strony", domyslnyTytul ),
		jezyk: napis( "Język strony", "pl" ),
		bezNode: takNie( "Całkowicie bez Node? Wymaga programu tsgo" ),
		tec: takNie( "Dodać Tec (kolorowanie kodu, highlight.js)?" ),
		tex: takNie( "Dodać Tex (wzory, KaTeX)?" ),
		typy: takNie( "Dodać types/deno.d.ts i tsconfig.json dla edytora?" ),
	};
}

const napis = ( pytanie: string, domyslny: string ): string => prompt( `${pytanie} [${domyslny}]:` )?.trim() || domyslny;
const takNie = ( pytanie: string ): boolean => /^t/i.test( prompt( `${pytanie} (t/n) [n]:` )?.trim() ?? "" );
