/**
 * @project-metadata
 * @path ./core/page/partial-hydration-runtime.ts
 * @module core/page/partial-hydration-runtime
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Skrypt przeglądarki: ożywia oznaczone fragmenty strony, a nie całą stronę.
 */

import { hydrationBoundary } from "./error-boundary.ts";
import { showBrowserError } from "./dev-notices.ts";
import { SLOT_ATTR } from "./hydration.ts";
import { type ProvidedHljs, provideHljs } from "../pipes/libraries.ts";
import { h, type ProvidedPreact, providePreact } from "../preact/bridge.ts";
import type { FunctionComponent } from "../preact/types.ts";

/**
 * Ożywia fragmenty strony, a nie całą stronę: <div data-hydration="/web/…/X.hydration.tsx"> dostaje domyślny eksport tego modułu.
 * Preact (i highlight.js, gdy ożywiany komponent używa Tec) podaje moduł startowy przeglądarki — infra/deno/sytax/partial-hydration-modules.ts.
 * Każdy komponent ożywa osobno, w granicy błędów: błąd jednego (także przy wczytaniu modułu) nie zatrzymuje pozostałych.
 */
export async function runHydration(
	preact: ProvidedPreact,
	hljs?: ProvidedHljs,
): Promise<void> {
	providePreact( preact );
	provideHljs( hljs );
	const components = document.querySelectorAll<HTMLElement>( "[data-hydration]" );
	const HydrationBoundary = hydrationBoundary( preact );

	await Promise.allSettled(
		[ ...components ].map( async ( el ) => {
			const src = el.dataset.hydration ?? "";
			const serverHtml = el.innerHTML;
			let mod: { default: FunctionComponent };
			try {
				mod = await import( `/${src.slice( 1 )}` );
			} catch ( error ) {
				el.dataset.hydrationError = String( error );
				console.error( `tsx-web: nie udało się wczytać ${src}`, error );
				showBrowserError( src, error );
				return;
			}
			const props = JSON.parse( el.dataset.props ?? "{}" );
			const slot = ownSlot( el );
			if ( slot ) {
				// Dzieci narysowane na serwerze wracają jako ten sam HTML: Preact nie rusza innerHTML
				// przy ożywianiu ani później, dopóki napis się nie zmieni.
				props.children = h( "div", {
					[SLOT_ATTR]: "",
					style: "display:contents",
					dangerouslySetInnerHTML: { __html: slot.innerHTML },
				} );
			}
			preact.hydrate(
				h( HydrationBoundary, { src, serverHtml }, h( mod.default, props ) ),
				el,
			);
		} ),
	);
}

/** Miejsce na dzieci tego komponentu, a nie innego, zagnieżdżonego w środku. */
function ownSlot( el: HTMLElement ): HTMLElement | null {
	for ( const s of el.querySelectorAll<HTMLElement>( `[${SLOT_ATTR}]` ) ) {
		if ( s.closest( "[data-hydration]" ) === el ) return s;
	}
	return null;
}
