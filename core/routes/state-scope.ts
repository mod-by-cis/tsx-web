// @project-metadata
// Path: core/routes/state-scope.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { projekt } from "../paths/project.ts";

/** Plik stanu w folderze trasy: sygnały wspólne dla tej strony i stron pod nią (core/page/state.ts). */
export const PLIK_STANU = "_state.ts";

/**
 * Sprawdza, czy strona używa tylko stanu ze swojej gałęzi: każdy _state.ts w jej grafie importów
 * musi leżeć w folderze jej index.tsx albo w folderze nad nim. Inaczej start się zatrzymuje.
 */
export function sprawdzStan( strona: URL, uzyte: readonly string[] ): void {
	const folderStrony = new URL( "./", strona ).href;
	for ( const url of uzyte ) {
		if ( !url.endsWith( `/${PLIK_STANU}` ) ) continue;
		const folderStanu = new URL( "./", url ).href;
		if ( !folderStrony.startsWith( folderStanu ) ) {
			throw new Error(
				`${wzgledna( strona.href )} używa ${wzgledna( url )}, który leży poza jej gałęzią — ${PLIK_STANU} obejmuje tylko strony w swoim folderze i pod nim`,
			);
		}
	}
}

const wzgledna = ( url: string ) => decodeURIComponent( url.slice( projekt().length ) );
