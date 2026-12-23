/**
 * @project-metadata
 * @path ./core/page/theme-mode.ts
 * @module core/page/theme-mode
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Skrypt dla przeglądarki: motyw jasny albo ciemny wybrany przełącznikiem w nawigacji, zapamiętany w localStorage.
 */

/** Klucz w localStorage z wyborem użytkownika: "light" albo "dark"; brak — jak system. */
export const THEME_STORAGE_KEY = "tsx-web-theme";

/** Atrybut przycisku, który przełącza motyw (przycisk rysuje core/routes/guidebar.tsx). */
export const THEME_TOGGLE_ATTR = "data-theme-toggle";

/**
 * Skrypt w <head>, przed treścią strony, więc strona od razu ma zapamiętany motyw (bez mignięcia drugiego).
 *
 * - Wybór z localStorage → `data-theme` na <html>; zmienne motywu reagują na niego w core/page/theme.css.
 * - Klik w `[data-theme-toggle]` ustawia motyw przeciwny do tego, który widać teraz (także gdy dotąd był systemowy).
 * - localStorage w try/catch: bywa niedostępny (np. tryb prywatny); wtedy wybór działa tylko do przeładowania.
 */
export const THEME_MODE = `(()=>{const r=document.documentElement;const k=${
	JSON.stringify( THEME_STORAGE_KEY )
};try{const t=localStorage.getItem(k);if(t==="light"||t==="dark")r.dataset.theme=t;}catch{}document.addEventListener("click",e=>{if(!(e.target instanceof Element)||!e.target.closest("[${THEME_TOGGLE_ATTR}]"))return;const now=r.dataset.theme??(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");const next=now==="dark"?"light":"dark";r.dataset.theme=next;try{localStorage.setItem(k,next);}catch{}});})();`;
