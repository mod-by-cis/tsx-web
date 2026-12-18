// mapping/engine-tsx/preact.map-entry-points.ts
/*
PRZEGLĄD DRZEWA PLIKÓW I DEKLARACJI TYPÓW (UNPKG):
- preact@11.3.0                 -> https://unpkg.com/preact@11.3.0/
- preact-render-to-string@6.8.4 -> https://unpkg.com/preact-render-to-string@6.8.4/

ZAMIENIONA MAPA (IMPORT MAP):
{
  "preact": "https://esm.sh/preact@11.3.0",
  "preact/": "https://esm.sh/preact@11.3.0/",
  "preact-render-to-string": "https://esm.sh/preact-render-to-string@6.8.4"
}

SKŁAD ENTRY POINTS:
- preact                     -> rdzeń biblioteki (h, createElement, render, hydrate, Component, Fragment, createRef, createContext, cloneElement, isValidElement, toChildArray, options) + typy (VNode, ComponentChildren, JSX itp.)
- preact/hooks               -> hooki stanowe i cyklu życia (useState, useReducer, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useContext, useImperativeHandle, useDebugValue, useErrorBoundary, useId)
- preact/compat              -> warstwa kompatybilności z React (forwardRef, memo, lazy, Suspense, createPortal, flushSync, StrictMode, Children, unmountComponentAtNode itp.)
- preact/compat/client       -> API klienckie React 18+ (createRoot, hydrateRoot)
- preact/compat/server       -> API serwerowe React (renderToString, renderToStaticMarkup)
- preact/debug               -> ostrzeżenia deweloperskie i walidacja w konsoli (efekt uboczny przy imporcie)
- preact/devtools            -> integracja z Preact DevTools (efekt uboczny przy imporcie)
- preact/test-utils          -> narzędzia testowe (act, setupRerender, teardown)
- preact/jsx-runtime         -> produkcyjny runtime JSX (jsx, jsxs, Fragment)
- preact/jsx-dev-runtime     -> deweloperski runtime JSX (jsxDEV, Fragment)
- preact-render-to-string    -> renderowanie VNode do HTML na serwerze (render, renderToString, renderToStaticMarkup)
- preact-render-to-string/jsx -> renderowanie SSR z sformatowanym wyjściem JSX
*/

// preact
export * as preact from "https://esm.sh/preact@11.3.0";

// preact/
export * as preactHooks from "https://esm.sh/preact@11.3.0/hooks";
export * as preactCompat from "https://esm.sh/preact@11.3.0/compat";
export * as preactCompatClient from "https://esm.sh/preact@11.3.0/compat/client";
export * as preactCompatServer from "https://esm.sh/preact@11.3.0/compat/server";
export * as preactDebug from "https://esm.sh/preact@11.3.0/debug";
export * as preactDevtools from "https://esm.sh/preact@11.3.0/devtools";
export * as preactTestUtils from "https://esm.sh/preact@11.3.0/test-utils";
export * as preactJsxRuntime from "https://esm.sh/preact@11.3.0/jsx-runtime";
export * as preactJsxDevRuntime from "https://esm.sh/preact@11.3.0/jsx-dev-runtime";

// preact-render-to-string
export * as preactRenderToString from "https://esm.sh/preact-render-to-string@6.8.4";
export * as preactRenderToStringJsx from "https://esm.sh/preact-render-to-string@6.8.4/jsx";
