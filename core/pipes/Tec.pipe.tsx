// @project-metadata
// Path: core/pipes/Tec.pipe.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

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

/** Nazwy i aliasy języków (wg definicji highlight.js 11.12.0); same definicje są w "highlight.js/lib/common", które podaje projekt. */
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

interface TecCommon {
	children: string;
	/** język do kolorowania składni, np. "typescript" albo "ts"; bez niego — zwykły tekst */
	lang?: TecLanguage;
}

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

export function Tec( { children, block = false, lang, widthTrim }: TecProps ): VNode {
	const language = lang === undefined ? undefined : `language-${lang}`;
	const code = ( className: string | undefined ) =>
		lang === undefined
			? <code class={className}>{children}</code>
			: <code class={cx( className, language )} dangerouslySetInnerHTML={{ __html: providedHljs().highlight( children, { language: lang, ignoreIllegals: true } ).value }} />;
	if ( !block ) return code( "tec" );
	if ( widthTrim === undefined ) return <pre class="tec tec-blok">{code(undefined)}</pre>;
	return <pre class="tec tec-blok tec-przyciety" style={`--tec-szerokosc: ${widthTrim}`}>{code(undefined)}</pre>;
}

type TemplateTag = ( s: TemplateStringsArray, ...w: unknown[] ) => VNode;

/** Kod w linii: {tec`…`} albo z kolorami {tec("ts")`…`}. */
export function tec( lang: TecLanguage ): TemplateTag;
export function tec( s: TemplateStringsArray, ...w: unknown[] ): VNode;
export function tec( a: TecLanguage | TemplateStringsArray, ...w: unknown[] ): VNode | TemplateTag {
	if ( typeof a === "string" ) return ( s, ...w2 ) => <Tec lang={a}>{verbatim( s, w2 )}</Tec>;
	return <Tec>{verbatim( a, w )}</Tec>;
}
export type OutTec = VNode | TemplateTag;

/** Opcje bloku dla {tecs({ … })`…`}: język i szerokość. */
export interface TecsOptions {
	lang?: TecLanguage;
	widthTrim?: Width;
}

/**
 * Kod wielolinijkowy: {tecs`…`}, {tecs("typescript")`…`} albo {tecs({ lang: "typescript", widthTrim: "50%" })`…`}
 * — bez pierwszej/ostatniej pustej linii i bez wspólnego wcięcia.
 */
export function tecs( options: TecLanguage | TecsOptions ): TemplateTag;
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
