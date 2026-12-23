/**
 * @project-metadata
 * @path ./core/pipes/Tec.pipe.tsx
 * @module core/pipes/Tec.pipe
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Rura Tec: kod w linii i bloki kodu z kolorowaniem składni (highlight.js), na serwerze i w przeglądarce.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Rura Tec: kod pokazany dosłownie, z kolorami składni albo bez.
 *
 * Rura to szablon z tagiem: `` tec`…` `` albo `` tec( "ts" )`…` ``; bloki wielolinijkowe: `` tecs( "ts" )`…` ``.
 *
 * ```tsx
 * import { tec, tecs } from "@cis/tsx-web/pipes/tec";
 *
 * <p>Zmienna {tec( "ts" )`const x = 1;`}</p>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Kod-Tec | Kod Tec} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Code-Tec | Code Tec} (EN)
 *
 * @module
 */
import { cx } from "../page/class-names.ts";
import { providedHljs } from "./libraries.ts";
import { h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";

/**
 * Kod wyświetlany dosłownie (jako tekst, nie renderowany). Bez `lang` Preact sam zamienia
 * <, & i " na encje; z `lang` koloruje highlight.js, który też zamienia je na encje —
 * w obu przypadkach nic z treści nie stanie się znacznikiem HTML.
 * Działa i na serwerze, i w ożywianym komponencie (highlight.js podaje projekt w pliku startowym).
 *
 *   W linii (<code>):              {tec`const x = { a: 1 };`}
 *   W linii, z kolorami:           {tec("ts")`const x: number = 1;`}
 *   Blok wielolinijkowy (<pre>):   {tecs`
 *                                     function f<T>(x: T): T {
 *                                       return x;
 *                                     }
 *                                   `}
 *   Blok z kolorami:               {tecs("typescript")`…`}
 *   Bloki obok siebie:             {tecs({ lang: "json", widthTrim: "50%" })`…`}
 *                                  {tecs({ lang: "json", widthTrim: "50%" })`…`}
 *   Jako komponent:                <Tec blok lang="typescript" widthTrim="50%">{tekst}</Tec>
 *
 * Szablony biorą treść dosłownie (String.raw): klamry, <…> i ukośniki (\n, \d) nie wymagają ucieczek.
 * Wyjątki — jak w każdym szablonie JS: odwrotny apostrof piszesz \` , a dosłowne ${ piszesz \${ .
 * Samo ${wyrażenie} to wstawka JavaScriptu (np. wartość policzona w kodzie strony).
 */

/** Nazwy i aliasy języków (wg definicji highlight.js 11.12.0); PEŁNA LISTA W : https://github.com/highlightjs/highlight.js/blob/main/SUPPORTED_LANGUAGES.md; same definicje są w "highlight.js/lib/common", które podaje projekt. */
export type TecLanguage =
	| "bash"
	| "css"
	| "javascript"
	| "json"
	| "rust"
	| "typescript"
	| "xml"
	| "ts"
	| "tsx"
	| "mts"
	| "cts"
	| "js"
	| "jsx"
	| "mjs"
	| "cjs"
	| "jsonc"
	| "json5"
	| "html"
	| "sh"
	| "zsh"
	| "rs";

/** Szerokość bloku dla `widthTrim`, np. "50%", "40rem", "80ch". */
export type Width = `${number}${"%" | "rem" | "em" | "ch" | "px"}`;

/** Wspólne właściwości `Tec`. */
export interface TecCommon {
	/** kod do pokazania dosłownie */
	children: string;
	/** język do kolorowania składni, np. "typescript" albo "ts"; bez niego — zwykły tekst */
	lang?: TecLanguage;
}

/** Właściwości `Tec`: kod w linii albo blok, z szerokością tylko dla bloku. */
export type TecProps =
	& TecCommon
	& (
		| {
			/** blok wielolinijkowy (<pre>) zamiast kodu w linii (<code>) */
			block: true;
			/**
			 * szerokość bloku, np. "50%"; blok z widthTrim staje w rzędzie obok sąsiednich bloków z widthTrim.
			 * Odstęp między blokami jest wliczony w szerokość, więc 2 × "50%" (albo "60%" + "40%") mieści się w jednym rzędzie.
			 */
			widthTrim?: Width;
		}
		| { block?: false; widthTrim?: never }
	);

/** Kod pokazany dosłownie: w linii (<code>) albo w bloku (<pre>), z kolorami, gdy podasz `lang`. */
export function Tec( { children, block = false, lang, widthTrim }: TecProps ): VNode {
	const language = lang === undefined ? undefined : `language-${lang}`;
	const code = ( className: string | undefined ) =>
		lang === undefined
			? <code class={className}>{children}</code>
			: <code class={cx( className, language )} dangerouslySetInnerHTML={{ __html: providedHljs().highlight( children, { language: lang, ignoreIllegals: true } ).value }} />;
	if ( !block ) return code( "tec" );
	if ( widthTrim === undefined ) return <pre class="tec tec-block">{code(undefined)}</pre>;
	return <pre class="tec tec-block tec-trimmed" style={`--tec-width: ${widthTrim}`}>{code(undefined)}</pre>;
}

/** Funkcja-tag szablonu: `` tag`…` `` daje węzeł JSX. */
export type TemplateTag = ( s: TemplateStringsArray, ...w: unknown[] ) => VNode;

/** Kod w linii: {tec`…`} albo z kolorami {tec("ts")`…`}. */
export function tec( lang: TecLanguage ): TemplateTag;
/** Kod w linii bez kolorów: {tec`…`}. */
export function tec( s: TemplateStringsArray, ...w: unknown[] ): VNode;
export function tec( a: TecLanguage | TemplateStringsArray, ...w: unknown[] ): VNode | TemplateTag {
	if ( typeof a === "string" ) return ( s, ...w2 ) => <Tec lang={a}>{verbatim( s, w2 )}</Tec>;
	return <Tec>{verbatim( a, w )}</Tec>;
}
/** Wynik `tec`: węzeł JSX albo tag, gdy podano język. */
export type OutTec = VNode | TemplateTag;

/** Opcje bloku dla {tecs({ … })`…`}: język i szerokość. */
export interface TecsOptions {
	/** język do kolorowania składni */
	lang?: TecLanguage;
	/** szerokość bloku, np. "50%" */
	widthTrim?: Width;
}

/**
 * Kod wielolinijkowy: {tecs`…`}, {tecs("typescript")`…`} albo {tecs({ lang: "typescript", widthTrim: "50%" })`…`}
 * — bez pierwszej/ostatniej pustej linii i bez wspólnego wcięcia.
 */
export function tecs( options: TecLanguage | TecsOptions ): TemplateTag;
/** Kod wielolinijkowy bez kolorów: {tecs`…`}. */
export function tecs( s: TemplateStringsArray, ...w: unknown[] ): VNode;
export function tecs( a: TecLanguage | TecsOptions | TemplateStringsArray, ...w: unknown[] ): VNode | TemplateTag {
	if ( isTemplate( a ) ) return <Tec block>{dedent( verbatim( a, w ) )}</Tec>;
	const options: TecsOptions = typeof a === "string" ? { lang: a } : a;
	return ( s, ...w2 ) => <Tec block {...options}>{dedent( verbatim( s, w2 ) )}</Tec>;
}

/** Szablon tagowany (tecs`…`) — w odróżnieniu od nazwy języka i obiektu opcji ma `raw`. */
const isTemplate = ( a: unknown ): a is TemplateStringsArray => Array.isArray( a ) && "raw" in a;

/** Treść szablonu dosłownie; \` → ` i \${ → ${ (inne ukośniki zostają, np. /\d+/). */
export function verbatim( s: TemplateStringsArray, w: readonly unknown[] ): string {
	return String.raw( s, ...w ).replace( /\\`/g, "`" ).replace( /\\\$\{/g, "${" );
}

/**
 * Usuwa pustą pierwszą i ostatnią linię (te przy backtickach) oraz wcięcie wspólne
 * dla wszystkich niepustych linii — kod może być wcięty razem z otaczającym TSX.
 */
export function dedent( text: string ): string {
	const lines = text.split( "\n" );
	if ( lines.length > 1 && lines[0]?.trim() === "" ) lines.shift();
	if ( lines.length > 1 && lines.at( -1 )?.trim() === "" ) lines.pop();
	const indents = lines.filter( ( l ) => l.trim() !== "" ).map( ( l ) => l.length - l.trimStart().length );
	const common = indents.length > 0 ? Math.min( ...indents ) : 0;
	return lines.map( ( l ) => l.slice( common ) ).join( "\n" );
}
