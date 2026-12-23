/**
 * @project-metadata
 * @path ./core/page/hydration.ts
 * @module core/page/hydration
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description hydrate: oznacza komponent, który ma ożyć w przeglądarce (ożywianie, hydration).
 */

/**
 * Ożywianie (hydration): komponent narysowany na serwerze, który ożywa w przeglądarce i reaguje na użytkownika.
 *
 * Plik komponentu musi mieć końcówkę `.hydration.tsx` i leżeć w projekcie poza `web/assets/`.
 *
 * ```tsx
 * import { useState } from "@cis/tsx-web/remap/preact/hooks";
 * import { hydrate } from "@cis/tsx-web/page/hydration";
 *
 * export default hydrate( import.meta.url, function Licznik() {
 * 	const [ n, setN ] = useState( 0 );
 * 	return <button type="button" onClick={() => setN( n + 1 )}>{n}</button>;
 * } );
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Ożywianie-Hydration | Ożywianie Hydration} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Hydration | Hydration} (EN)
 *
 * @module
 */
import { h } from "../preact/bridge.ts";
import { projectRoot } from "../paths/project.ts";
import type { ComponentChildren, FunctionComponent } from "../preact/types.ts";

const IS_BROWSER = typeof document !== "undefined";

/** Oznacza dzieci komponentu narysowane na serwerze (core/page/partial-hydration-runtime.ts). */
export const SLOT_ATTR = "data-hydration-slot";

/**
 * Komponent, który ożywa w przeglądarce. W pliku dowolnym pliku *.hydration.tsx w katalogu projektu (poza web/assets/):
 *
 *   export default hydrate( import.meta.url, function Licznik( props ) { … } );
 *
 * Serwer rysuje komponent w środku <div data-hydration="/web/…/X.hydration.tsx" data-props="{…}">.
 * Przeglądarka dostaje sam komponent; core/page/partial-hydration-runtime.ts importuje plik spod tego adresu i ożywia go.
 *
 * Dane wejściowe muszą dać się zapisać jako JSON. Wyjątkiem są `children`: serwer zamienia je na HTML,
 * a komponent ich nie rysuje od nowa, więc nie reagują na użytkownika (ożywiane komponenty w ich środku ożywają osobno).
 *
 * Trzeci argument, `prepare`, zamienia na serwerze dane wejściowe W na dane komponentu P, zanim powstanie JSON —
 * dla tego, czego JSON nie uniesie (funkcje, JSX w atrybucie). Działa tylko na serwerze, ale jego moduł trafia
 * do przeglądarki razem z komponentem, więc może importować tylko to, co tam działa.
 */
export function hydrate<P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
): FunctionComponent<P>;
/**
 * Wersja z `prepare`: na serwerze zamienia dane wejściowe W na dane komponentu P, zanim powstanie JSON
 * (dla funkcji i JSX w atrybutach, których JSON nie uniesie).
 */
export function hydrate<W extends object, P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
	prepare: ( input: W ) => P,
): FunctionComponent<W>;
export function hydrate<W extends object, P extends object>(
	moduleUrl: string,
	Component: FunctionComponent<P>,
	prepare?: ( input: W ) => P,
): FunctionComponent<P> | FunctionComponent<W> {
	if ( IS_BROWSER ) return Component;
	const ROOT = projectRoot();
	if ( !moduleUrl.startsWith( ROOT ) ) {
		throw new Error( `component outside the project: ${moduleUrl}` );
	}
	const src = "/" + moduleUrl.slice( ROOT.length );
	const Wrapped: FunctionComponent<W> = ( input ) => {
		const { children, ...props } = ( prepare ? prepare( input ) : input ) as P & { children?: ComponentChildren };
		return h(
			"div",
			{
				"data-hydration": src,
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
