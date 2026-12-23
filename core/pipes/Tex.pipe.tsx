/**
 * @project-metadata
 * @path ./core/pipes/Tex.pipe.tsx
 * @module core/pipes/Tex.pipe
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Rura Tex: wzory matematyczne w linii i w bloku (KaTeX), tylko na serwerze.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Rura Tex: wzory w LaTeX, rysowane przez KaTeX na serwerze.
 *
 * Rura to szablon z tagiem: `` tex`…` `` w linii albo `` texBlock`…` `` w osobnym bloku.
 *
 * ```tsx
 * import { tex, texBlock } from "@cis/tsx-web/pipes/tex";
 *
 * <p>Pole koła: {tex`\pi r^2`}</p>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Wzory-Tex | Wzory Tex} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Formulae-Tex | Formulae Tex} (EN)
 *
 * @module
 */
import { providedKatex } from "./libraries.ts";
import { h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";

/**
 * Wzór KaTeX renderowany na serwerze: do przeglądarki idzie gotowy HTML
 * (+ arkusz KaTeX, dołączany tylko do stron z Tex), bez JS. Tylko po stronie serwera —
 * w ożywianym komponencie nie zadziała (katex nie jest w import mapie przeglądarki).
 * Błąd składni nie przerywa renderowania: KaTeX pokazuje go na czerwono.
 */
export function Tex(
	{ children, display = false }: { children: string; display?: boolean },
): VNode {
	const html = providedKatex().renderToString( children, {
		displayMode: display,
		throwOnError: false,
	} );
	return display ? <div class="tex tex-blok" dangerouslySetInnerHTML={{ __html: html }} /> : <span class="tex" dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Wzór w linii jako szablon: {tex`\Psi_{10_{sosa}}`}. Treść jest brana
 * dosłownie (String.raw), więc klamry i ukośniki (\frac, \times) nie
 * wymagają ucieczek. Jedyny wyjątek: `${…}` to wstawka JavaScriptu.
 */
export const tex = ( s: TemplateStringsArray, ...w: unknown[] ): VNode => <Tex>{String.raw( s, ...w )}</Tex>;

/** Wzór blokowy (wyśrodkowany, w osobnej linii): {texBlock`…`}. */
export const texBlock = ( s: TemplateStringsArray, ...w: unknown[] ): VNode => <Tex display>{String.raw( s, ...w )}</Tex>;
