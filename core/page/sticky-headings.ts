/**
 * @project-metadata
 * @path ./core/page/sticky-headings.ts
 * @module core/page/sticky-headings
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Skrypt przeglądarki: przyklejone nagłówki sekcji układają się jeden pod drugim (jak Sticky Scroll w edytorze).
 */

/** Atrybut elementu, który przykleja się u góry przy przewijaniu (nagłówek `Section`: `<header>` albo `<summary>`). */
export const STICKY_HEADING_ATTR = "data-sticky-heading";

/** Atrybut na <html>: przyklejone nagłówki są włączone (`StickyHeadings` w ConfigTSXWEB.toml). */
export const STICKY_HEADINGS_ROOT_ATTR = "data-sticky-headings";

/**
 * Samo CSS (`position: sticky`) trzyma nagłówek, dopóki trwa jego sekcja. Skrypt dodaje tylko odstęp od góry:
 * wysokość przyklejonych pasków u góry ([data-sticky-bar="top"]) + wysokości przyklejonych nagłówków sekcji nadrzędnych.
 * Wynik trafia do zmiennej `--section-sticky-offset` na każdym nagłówku; ResizeObserver liczy ją od nowa, gdy coś zmieni wysokość.
 * Bez JS wszystkie nagłówki kleją się pod paskami (zagnieżdżony zasłania wtedy rodzica).
 */
export const STICKY_HEADINGS =
	`(()=>{const A="[${STICKY_HEADING_ATTR}]";const place=()=>{let top=0;for(const b of document.querySelectorAll('[data-sticky-bar="top"]'))top+=b.getBoundingClientRect().height;const all=[...document.querySelectorAll(A)];for(const h of all){let t=top;for(const a of all)if(a!==h&&a.parentElement.contains(h))t+=a.getBoundingClientRect().height;h.style.setProperty("--section-sticky-offset",t+"px");}};addEventListener("DOMContentLoaded",()=>{const o=new ResizeObserver(place);for(const e of document.querySelectorAll(A+',[data-sticky-bar="top"]'))o.observe(e);place();});})();`;
