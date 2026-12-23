/**
 * @project-metadata
 * @path ./core/routes/state-scope.ts
 * @module core/routes/state-scope
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Plik stanu (_state.ts) w folderze trasy i zasięg stanu gałęzi.
 */

import { projectRoot } from "../paths/project.ts";
import { branchFiles } from "./branch-files.ts";

/** Plik stanu w folderze trasy: sygnały wspólne dla tej strony i stron pod nią (core/page/state.ts). */
export const STATE_FILE = "_state.ts";

/** Pliki _state.ts, które obejmują stronę: w folderze jej index.tsx i nad nim, od zewnętrznego. */
export function findStates( pageFile: URL ): Promise<URL[]> {
	return branchFiles( pageFile, STATE_FILE );
}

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
