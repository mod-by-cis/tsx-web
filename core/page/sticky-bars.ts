/**
 * @project-metadata
 * @path ./core/page/sticky-bars.ts
 * @module core/page/sticky-bars
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Skrypt przeglądarki: mierzy przyklejone paski [data-sticky-bar] i ustawia --sticky-bar-top, --sticky-bar-bottom.
 */

/**
 * Skrypt dla przeglądarki: sumy wysokości przyklejonych listew → zmienne CSS na <html>:
 *   [data-sticky-bar="top"] (np. nawigacja z core/routes/guidebar.tsx) → --sticky-bar-top
 *   [data-sticky-bar="bottom"] (np. FootBar)  → --sticky-bar-bottom
 * Z nich Table liczy wiersze "fill…" (wysokość ekranu między listwami). ResizeObserver
 * odświeża wartości, gdy listwa zmieni wysokość (np. pojawi się pasek przewijania).
 */
export const STICKY_BARS =
	`(()=>{const r=document.documentElement;const measure=()=>{for(const s of["top","bottom"]){let h=0;for(const e of document.querySelectorAll('[data-sticky-bar="'+s+'"]'))h+=e.getBoundingClientRect().height;r.style.setProperty("--sticky-bar-"+s,h+"px");}};addEventListener("DOMContentLoaded",()=>{const o=new ResizeObserver(measure);for(const e of document.querySelectorAll("[data-sticky-bar]"))o.observe(e,{box:"border-box"});measure();});})();`;
