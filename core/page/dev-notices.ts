/**
 * @project-metadata
 * @path ./core/page/dev-notices.ts
 * @module core/page/dev-notices
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Komunikaty trybu dev wyświetlane na samej stronie.
 */

import { h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";

/**
 * Komunikaty trybu dev (core/server/mode.ts) na samej stronie. Style są w atrybutach `style`, a nie w CSS:
 * mają być widoczne także wtedy, gdy zepsuty jest CSS projektu, i nie wchodzą w warstwy.
 */

/** Atrybut <html> w trybie dev: po nim przeglądarka wie, że może pokazywać błędy na stronie. */
export const DEV_ATTR = "data-dev";

/** Skrypt wewnątrz paska: „×” usuwa pasek. */
const CLOSE_SCRIPT = `(()=>{const bar=document.currentScript.parentElement;bar.querySelector("button").onclick=()=>bar.remove();})();`;

const CLOSE = "position:absolute;top:.25rem;right:.5rem;border:0;background:none;font:inherit;font-size:1.2rem;cursor:pointer";

/**
 * Żółty pasek na górze strony: błędy zamienione na ostrzeżenia przez [dev] warn-only.
 * Ma przypominać, żeby sprawdzenie włączyć z powrotem; „×” chowa go do następnego wczytania.
 */
export function DevWarnings( { warnings }: { warnings: readonly string[] } ): VNode | null {
	if ( warnings.length === 0 ) return null;
	return h(
		"div",
		{
			"data-dev-warnings": "",
			style: "position:relative;background:#fff3c4;color:#3d2e00;border-bottom:2px solid #e0b400;padding:.5rem 2.5rem .5rem 1rem;font:14px/1.4 system-ui,sans-serif",
		},
		h( "strong", null, "[dev] warn-only — ostrzeżenia zamiast błędów (ConfigTSXWEB.toml):" ),
		h( "ul", { style: "margin:.25rem 0 0;padding-left:1.25rem" }, ...warnings.map( ( w ) => h( "li", { style: "white-space:pre-wrap" }, w ) ) ),
		h( "button", { type: "button", "aria-label": "zamknij", style: CLOSE }, "×" ),
		// renderToString pomija atrybuty on…, więc przycisk dostaje obsługę z małego skryptu obok
		h( "script", { dangerouslySetInnerHTML: { __html: CLOSE_SCRIPT } } ),
	);
}

/**
 * Czerwony panel w prawym dolnym rogu: błędy ożywiania komponentów w przeglądarce.
 * Kolejne błędy dopisują się do tego samego panelu. Tylko w trybie dev; poza nim zostaje sama konsola.
 */
export function showBrowserError( src: string, error: unknown ): void {
	if ( typeof document === "undefined" || !document.documentElement.hasAttribute( DEV_ATTR ) ) return;
	let list = document.querySelector<HTMLElement>( "[data-dev-errors] ul" );
	if ( list === null ) {
		const panel = document.createElement( "div" );
		panel.dataset.devErrors = "";
		panel.style.cssText =
			"position:fixed;right:1rem;bottom:1rem;z-index:2147483647;max-width:min(40rem,90vw);max-height:50vh;overflow:auto;background:#fde8e8;color:#5c0a0a;border:2px solid #c81e1e;border-radius:.5rem;padding:.5rem 2.5rem .5rem 1rem;font:14px/1.4 system-ui,sans-serif;box-shadow:0 .25rem 1rem #0003";
		const title = document.createElement( "strong" );
		title.textContent = "Błąd ożywiania (szczegóły w konsoli):";
		list = document.createElement( "ul" );
		list.style.cssText = "margin:.25rem 0 0;padding-left:1.25rem";
		const close = document.createElement( "button" );
		close.type = "button";
		close.ariaLabel = "zamknij";
		close.textContent = "×";
		close.style.cssText = CLOSE;
		close.onclick = () => panel.remove();
		panel.append( title, list, close );
		document.body.append( panel );
	}
	const item = document.createElement( "li" );
	item.style.whiteSpace = "pre-wrap";
	item.textContent = `${src}: ${error instanceof Error ? error.message : String( error )}`;
	list.append( item );
}
