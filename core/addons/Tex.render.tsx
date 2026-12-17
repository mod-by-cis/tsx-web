// @project-metadata
// Path: core/addons/Tex.render.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { podanyKatex } from "../engine/addons-libraries.ts";
import { h } from "../engine/preact-bridge.ts";
import type { VNode } from "../engine/preact-types.ts";

/**
 * Wzór KaTeX renderowany na serwerze: do przeglądarki idzie gotowy HTML
 * (+ arkusz KaTeX, dołączany tylko do stron z Tex), bez JS. Tylko po stronie serwera —
 * w wyspie nie zadziała (katex nie jest w import mapie przeglądarki).
 * Błąd składni nie przerywa renderowania: KaTeX pokazuje go na czerwono.
 */
export function Tex(
	{ children, display = false }: { children: string; display?: boolean },
): VNode {
	const html = podanyKatex().renderToString( children, {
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

/** Wzór blokowy (wyśrodkowany, w osobnej linii): {texBlok`…`}. */
export const texBlok = ( s: TemplateStringsArray, ...w: unknown[] ): VNode => <Tex display>{String.raw( s, ...w )}</Tex>;
