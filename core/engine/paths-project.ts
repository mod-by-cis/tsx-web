// @project-metadata
// Path: core/engine/paths-project.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Katalog projektu (adres file:///…/ z ukośnikiem na końcu). Silnik leży w paczce, a nie obok strony,
 * więc nie może liczyć go od własnego położenia. Dostaje go z pliku startowego.
 */
let katalog: string | undefined;

/** Ustawia katalog projektu: ten, w którym leży plik startowy. */
export function ustawProjekt( adresStartu: string ): void {
	katalog = new URL( "./", adresStartu ).href;
}

/** Katalog projektu; błąd, gdy silnik jeszcze nie wystartował. */
export function projekt(): string {
	if ( katalog === undefined ) throw new Error( "tsx-web: nieznany katalog projektu — najpierw start( import.meta.url, … )" );
	return katalog;
}

/** Adres pliku albo folderu projektu, np. `wProjekcie( "site/routes/" )`. */
export const wProjekcie = ( sciezka: string ): URL => new URL( sciezka, projekt() );
