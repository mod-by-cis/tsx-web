/**
 * @project-metadata
 * @path ./core/paths/project.ts
 * @module core/paths/project
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Katalog projektu (adres file:///…/) i adresy względem niego.
 */

/**
 * Katalog projektu (adres file:///…/ z ukośnikiem na końcu). Silnik leży w paczce, a nie obok strony,
 * więc nie może liczyć go od własnego położenia. Dostaje go z pliku startowego.
 */
let directory: string | undefined;

/** Ustawia katalog projektu: ten, w którym leży plik startowy. */
export function setProject( startUrl: string ): void {
	directory = new URL( "./", startUrl ).href;
}

/** Katalog projektu; błąd, gdy silnik jeszcze nie wystartował. */
export function projectRoot(): string {
	if ( directory === undefined ) throw new Error( "tsx-web: nieznany katalog projektu — najpierw start( import.meta.url, … )" );
	return directory;
}

/** Adres pliku albo folderu projektu, np. `inProject( "web/routes/" )`. */
export const inProject = ( path: string ): URL => new URL( path, projectRoot() );
