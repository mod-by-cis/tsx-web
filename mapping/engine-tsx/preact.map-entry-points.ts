/**
 * @project-metadata
 * @path ./mapping/engine-tsx/preact.map-entry-points.ts
 * @module mapping/engine-tsx/preact.map-entry-points
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Karta spisu: Preact i renderowanie na serwerze, wejścia z pola exports w package.json.
 */

/*
 * Preact i renderowanie na serwerze.
 * Spis z pola `exports` w package.json: preact 11.3.0, preact-render-to-string 6.8.4.
 * Pominięte, bo nie zadziałają w tsx-web:
 *   preact-render-to-string/stream       strumieniowanie wymaga działającego serwera, a nie GitHub Pages
 *   preact-render-to-string/stream-node  wymaga Node
 *   preact/compat/server                 to samo strumieniowanie (renderToPipeableStream, renderToReadableStream)
 *   preact/compat/server.browser         w package.json bez wejścia dla importu (tylko typy)
 */

import { library } from "../library.ts";

export const PREACT = library( [
	[
		[ "preact", "11.3.0" ],
		[ "preact-render-to-string", "6.8.4" ],
	],
	[
		[ "preact", "https://esm.sh/preact@11.3.0", true ],
		[ "preact/", "https://esm.sh/preact@11.3.0/", true ],
		// ?external=preact: ten sam Preact co wyżej, a nie własna kopia esm.sh (inaczej błąd „__H” w hookach)
		[ "preact-render-to-string", "https://esm.sh/preact-render-to-string@6.8.4?external=preact", false ],
		[ "preact-render-to-string/jsx", "https://esm.sh/preact-render-to-string@6.8.4/jsx?external=preact", false ],
	],
	[
		[
			"preact",
			"rdzeń: h, createElement, render, hydrate, Component, Fragment, createContext, createRef, createPortal, cloneElement, isValidElement, toChildArray, options",
			"engine",
		],
		[
			"preact/hooks",
			"hooki: useState, useReducer, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useContext, useImperativeHandle, useDebugValue, useErrorBoundary, useId",
			"available",
		],
		[ "preact/jsx-runtime", "zamiana JSX na wywołania funkcji (jsx, jsxs, Fragment); używa jej każdy plik .tsx projektu", "engine" ],
		[ "preact/jsx-dev-runtime", "to samo w trybie deweloperskim (jsxDEV)", "available" ],
		[ "preact/compat", "zgodność z Reactem; leniwe komponenty: lazy i Suspense; także memo, forwardRef, PureComponent, Children, startTransition, use…", "planned" ],
		[ "preact/compat/client", "API Reacta 18 dla przeglądarki: createRoot, hydrateRoot", "available" ],
		[ "preact/compat/jsx-runtime", "runtime JSX dla bibliotek pisanych dla Reacta", "available" ],
		[ "preact/compat/jsx-dev-runtime", "to samo w trybie deweloperskim", "available" ],
		[ "preact/compat/compiler-runtime", "funkcja c dla kodu z kompilatora Reacta", "available" ],
		[ "preact/compat/scheduler", "unstable_runWithPriority dla bibliotek Reacta, które go wymagają", "available" ],
		[ "preact/compat/test-utils", "narzędzia testowe w wersji zgodnej z Reactem", "available" ],
		[ "preact/debug", "ostrzeżenia w konsoli o błędach w komponentach; działa samym importem (resetPropWarnings)", "available" ],
		[ "preact/devtools", "połączenie z rozszerzeniem Preact DevTools; działa samym importem (addHookName)", "available" ],
		[ "preact/test-utils", "narzędzia testowe: act, setupRerender, teardown", "available" ],
		[ "preact-render-to-string", "HTML z komponentów na serwerze: renderToString; renderToStringAsync czeka na lazy i Suspense", "engine" ],
		[ "preact-render-to-string/jsx", "zapis drzewa komponentów jako tekst JSX: render, shallowRender", "available" ],
	],
] );
