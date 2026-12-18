// @project-metadata
// Path: core/routes/state-scope.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { projectRoot } from "../paths/project.ts";

/** Plik stanu w folderze trasy: sygnały wspólne dla tej strony i stron pod nią (core/page/state.ts). */
export const STATE_FILE = "_state.ts";

/**
 * Sprawdza, czy strona używa tylko stanu ze swojej gałęzi: każdy _state.ts w jej grafie importów
 * musi leżeć w folderze jej index.tsx albo w folderze nad nim. Inaczej start się zatrzymuje.
 */
export function checkStateScope( pageFile: URL, used: readonly string[] ): void {
	const pageFolder = new URL( "./", pageFile ).href;
	for ( const url of used ) {
		if ( !url.endsWith( `/${STATE_FILE}` ) ) continue;
		const stateFolder = new URL( "./", url ).href;
		if ( !pageFolder.startsWith( stateFolder ) ) {
			throw new Error(
				`${relative( pageFile.href )} używa ${relative( url )}, który leży poza jej gałęzią — ${STATE_FILE} obejmuje tylko strony w swoim folderze i pod nim`,
			);
		}
	}
}

const relative = ( url: string ) => decodeURIComponent( url.slice( projectRoot().length ) );
