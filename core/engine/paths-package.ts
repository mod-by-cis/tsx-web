// @project-metadata
// Path: core/engine/paths-package.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Położenie paczki i jej części dostępne w przeglądarce.
 * Pliki paczki leżą poza projektem (po publikacji pod https://jsr.io/…), więc serwer podaje je
 * przeglądarce pod osobnym przedrostkiem, obok plików projektu (/site/…).
 */

import { projekt, wProjekcie } from "./paths-project.ts";

/** Katalog paczki: https://jsr.io/@cis/tsx-web/<wersja>/ albo lokalny file:///…/tsx-web/. */
export const PAKIET: string = new URL( "../../", import.meta.url ).href;

/** Przedrostek adresów paczki na stronie, np. /@tsx-web/core/engine/client-hydrate.ts. */
export const ADRES_PAKIETU = "/@tsx-web/";

/** Moduł, od którego zaczyna przeglądarka; nie jest plikiem, jego treść tworzy core/engine/client-modules.ts. */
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

/** Importy z paczki dozwolone w kodzie przeglądarki (wyspach) → plik w paczce. */
export const DLA_WYSP = {
	"@cis/tsx-web/island": "core/engine/client-island.ts",
	"@cis/tsx-web/tec": "core/addons/Tec.render.tsx",
	"@cis/tsx-web/table": "widget/Table.widget.tsx",
	"@cis/tsx-web/title": "widget/Title.widgets.tsx",
} as const;

/** Czy ten import z paczki wolno wysłać do przeglądarki. */
export const jestDlaWysp = ( spec: string ): spec is keyof typeof DLA_WYSP => Object.hasOwn( DLA_WYSP, spec );
