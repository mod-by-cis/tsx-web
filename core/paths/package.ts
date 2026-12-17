// @project-metadata
// Path: core/paths/package.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Położenie paczki na dysku albo w sieci i na stronie.
 * Pliki paczki leżą poza projektem (po publikacji pod https://jsr.io/…), więc serwer podaje je
 * przeglądarce pod osobnym przedrostkiem, obok plików projektu (/web/…).
 */

import { projekt, wProjekcie } from "./project.ts";

/** Katalog paczki: https://jsr.io/@cis/tsx-web/<wersja>/ albo lokalny file:///…/tsx-web/. */
export const PAKIET: string = new URL( "../../", import.meta.url ).href;

/** Przedrostek adresów paczki na stronie, np. /@tsx-web/core/page/partial-hydration-runtime.ts. */
export const ADRES_PAKIETU = "/@tsx-web/";

/** Moduł, od którego zaczyna przeglądarka; nie jest plikiem, jego treść tworzy core/loader/partial-hydration-modules.ts. */
export const START_KLIENTA = `${ADRES_PAKIETU}start.ts` as const;

/** Adres na stronie → adres pliku: /@tsx-web/… w paczce, reszta w projekcie. */
export function adresPliku( sciezka: string ): string {
	return sciezka.startsWith( ADRES_PAKIETU ) ? new URL( sciezka.slice( ADRES_PAKIETU.length ), PAKIET ).href : wProjekcie( `.${sciezka}` ).href;
}

/** Adres pliku → adres na stronie (odwrotność `adresPliku`). */
export function adresNaStronie( plik: string ): string {
	return plik.startsWith( PAKIET ) ? ADRES_PAKIETU + plik.slice( PAKIET.length ) : "/" + plik.slice( projekt().length );
}

/** Czy plik należy do projektu albo do paczki. */
export const jestLokalny = ( plik: string ): boolean => plik.startsWith( projekt() ) || plik.startsWith( PAKIET );
