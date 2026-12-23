/**
 * @project-metadata
 * @path ./core/paths/package.ts
 * @module core/paths/package
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Położenie paczki na dysku albo w sieci i adres skryptu startowego dla przeglądarki.
 */

/**
 * Położenie paczki na dysku albo w sieci i na stronie.
 * Pliki paczki leżą poza projektem (po publikacji pod https://jsr.io/…), więc serwer podaje je
 * przeglądarce pod osobnym przedrostkiem, obok plików projektu (/web/…).
 */

import { inProject, projectRoot } from "./project.ts";

/** Katalog paczki: https://jsr.io/@cis/tsx-web/<wersja>/ albo lokalny file:///…/tsx-web/. */
export const PACKAGE_ROOT: string = new URL( "../../", import.meta.url ).href;

/** Przedrostek adresów paczki na stronie, np. /@tsx-web/core/page/partial-hydration-runtime.ts. */
export const PACKAGE_PATH = "/@tsx-web/";

/** Moduł, od którego zaczyna przeglądarka; nie jest plikiem, jego treść tworzy infra/deno/sytax/partial-hydration-modules.ts. */
export const BROWSER_START = `${PACKAGE_PATH}start.ts` as const;

/** Adres na stronie → adres pliku: /@tsx-web/… w paczce, reszta w projekcie. */
export function fileFromPath( path: string ): string {
	return path.startsWith( PACKAGE_PATH ) ? new URL( path.slice( PACKAGE_PATH.length ), PACKAGE_ROOT ).href : inProject( `.${path}` ).href;
}

/** Adres pliku → adres na stronie (odwrotność `fileFromPath`). */
export function browserPath( file: string ): string {
	return file.startsWith( PACKAGE_ROOT ) ? PACKAGE_PATH + file.slice( PACKAGE_ROOT.length ) : "/" + file.slice( projectRoot().length );
}

/** Czy plik należy do projektu albo do paczki. */
export const isLocal = ( file: string ): boolean => file.startsWith( projectRoot() ) || file.startsWith( PACKAGE_ROOT );
