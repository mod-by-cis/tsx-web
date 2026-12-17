// @project-metadata
// Path: core/page/client-island.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { h } from "../preact/bridge.ts";
import { projekt } from "../paths/project.ts";
import type { ComponentChildren, FunctionComponent } from "../preact/types.ts";

const IS_BROWSER = typeof document !== "undefined";

/** Oznacza dzieci wyspy narysowane na serwerze (core/page/client-hydrate.ts). */
export const SLOT_ATTR = "data-island-slot";

/**
 * Robi z komponentu wyspę. W pliku site/client/**\/*.island.tsx:
 *
 *   export default island( import.meta.url, function Licznik( props ) { … } );
 *
 * Serwer rysuje komponent w środku <div data-island="/site/client/…/X.island.tsx" data-props="{…}">.
 * Przeglądarka dostaje sam komponent; core/page/client-hydrate.ts importuje plik spod tego adresu i ożywia go.
 *
 * Dane wejściowe muszą dać się zapisać jako JSON. Wyjątkiem są `children`: serwer zamienia je na HTML,
 * a wyspa ich nie rysuje od nowa, więc nie reagują na użytkownika (wyspy zagnieżdżone w nich ożywają osobno).
 *
 * Trzeci argument, `prepare`, zamienia na serwerze dane wejściowe W na dane wyspy P, zanim powstanie JSON —
 * dla tego, czego JSON nie uniesie (funkcje, JSX w atrybucie). Działa tylko na serwerze, ale jego moduł trafia
 * do przeglądarki razem z wyspą, więc może importować tylko to, co tam działa.
 */
export function island<P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
): FunctionComponent<P>;
export function island<W extends object, P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
	prepare: ( input: W ) => P,
): FunctionComponent<W>;
export function island<W extends object, P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
	prepare?: ( input: W ) => P,
): FunctionComponent<P> | FunctionComponent<W> {
	if ( IS_BROWSER ) return Component;
	const ROOT = projekt();
	if ( !moduleUrl.startsWith( ROOT ) ) {
		throw new Error( `island outside the project: ${moduleUrl}` );
	}
	const src = "/" + moduleUrl.slice( ROOT.length );
	const Wrapped: FunctionComponent<W> = ( input ) => {
		const { children, ...props } = ( prepare ? prepare( input ) : input ) as P & { children?: ComponentChildren };
		return h(
			"div",
			{
				"data-island": src,
				"data-props": JSON.stringify( props ),
				style: "display:contents",
			},
			h(
				Component,
				{
					...props,
					children: children == null ? children : h(
						"div",
						{ [SLOT_ATTR]: "", style: "display:contents" },
						children,
					),
				} as unknown as P,
			),
		);
	};
	return Wrapped;
}
