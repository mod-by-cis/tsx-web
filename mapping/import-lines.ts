/**
 * @project-metadata
 * @path ./mapping/import-lines.ts
 * @module mapping/import-lines
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Wiersze imports dla deno.json projektu i nazwy dla mapy przeglądarki, z kart spisu.
 */

/**
 * Wiersze `imports` dla deno.json projektu i nazwy dla mapy przeglądarki — z kart spisu (mapping/all.ts).
 *
 * Każdy wiersz ma bliźniaka z przedrostkiem REMAP, z tym samym adresem:
 *   "preact/"                     → https://esm.sh/preact@11.3.0/
 *   "@cis/tsx-web/remap/preact/"  → https://esm.sh/preact@11.3.0/
 * W kodzie strony `import … from "@cis/tsx-web/remap/preact/hooks"` od razu mówi, że to część zestawu tsx-web.
 * To nazwy z mapy projektu, a nie import paczki, więc zakaz adresów https:// w JSR ich nie dotyczy.
 * Zwykłe nazwy muszą zostać: biblioteki z esm.sh mają w swoim kodzie gołe "preact" (dopisek ?external=).
 * Ten sam adres to ten sam moduł, więc obie nazwy dają jeden egzemplarz.
 */
import { LIBRARIES } from "./all.ts";
import type { ImportLine } from "./library.ts";

/** Przedrostek bliźniaków. Paczka nie może eksportować niczego pod "./remap/", bo zderzyłoby się to z mapą projektu. */
export const REMAP = "@cis/tsx-web/remap/";

/** Najpierw zwykłe nazwy ze wszystkich kart, potem ich bliźniaki z przedrostkiem REMAP. */
export function importLines(): readonly ImportLine[] {
	const plain = LIBRARIES.flatMap( ( [ , imports ] ) => imports );
	return [ ...plain, ...plain.map( ( [ name, url, browser ] ): ImportLine => [ `${REMAP}${name}`, url, browser ] ) ];
}

/** Nazwy dla mapy przeglądarki (`browser-imports`): wiersze oznaczone w karcie jako `true`. */
export const browserImports = (): readonly string[] => importLines().filter( ( [ , , browser ] ) => browser ).map( ( [ name ] ) => name );
