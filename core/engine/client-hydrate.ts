// @project-metadata
// Path: core/engine/client-hydrate.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { SLOT_ATTR } from "./client-island.ts";
import { podajHljs, type PodanyHljs } from "./addons-libraries.ts";
import { h, podajPreact, type PodanyPreact } from "./preact-bridge.ts";
import type { FunctionComponent } from "./preact-types.ts";

/**
 * Ożywia każdą wyspę: <div data-island="/site/client/…/X.island.tsx"> dostaje domyślny eksport tego modułu.
 * Preact (i highlight.js, gdy wyspa używa Tec) podaje moduł startowy przeglądarki — core/engine/client-modules.ts.
 */
export async function ozyw( preact: PodanyPreact, hljs?: PodanyHljs ): Promise<void> {
	podajPreact( preact );
	podajHljs( hljs );
	const islands = document.querySelectorAll<HTMLElement>( "[data-island]" );

	await Promise.all( [ ...islands ].map( async ( el ) => {
		const mod: { default: FunctionComponent } = await import( `/${el.dataset.island?.slice( 1 )}` );
		const props = JSON.parse( el.dataset.props ?? "{}" );
		const slot = ownSlot( el );
		if ( slot ) {
			// Server-rendered children, passed back as the same HTML: Preact does not
			// touch innerHTML while hydrating, nor later while the string is unchanged.
			props.children = h( "div", {
				[SLOT_ATTR]: "",
				style: "display:contents",
				dangerouslySetInnerHTML: { __html: slot.innerHTML },
			} );
		}
		preact.hydrate( h( mod.default, props ), el );
	} ) );
}

/** The slot of this island (not of an island nested inside it). */
function ownSlot( el: HTMLElement ): HTMLElement | null {
	for ( const s of el.querySelectorAll<HTMLElement>( `[${SLOT_ATTR}]` ) ) {
		if ( s.closest( "[data-island]" ) === el ) return s;
	}
	return null;
}
