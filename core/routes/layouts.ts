// @project-metadata
// Path: core/routes/layouts.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { wProjekcie } from "../paths/project.ts";

/** Plik ramy w folderze trasy. Folder zaczynający się od „_” nie jest adresem, więc nazwa nie koliduje ze stroną. */
export const PLIK_RAMY = "_layout.tsx";

/**
 * Ramy strony: pliki _layout.tsx w folderze jej index.tsx i w każdym folderze nad nim, aż do web/routes/,
 * od zewnętrznej (web/routes/_layout.tsx) do wewnętrznej. Rama obejmuje swoją stronę i strony pod nią:
 *
 *   export default function Rama( { children } ) { return <div class="dokumentacja">{children}</div>; }
 */
export async function ramyStrony( strona: URL ): Promise<URL[]> {
	const korzen = wProjekcie( "web/routes/" ).href;
	const ramy: URL[] = [];
	for ( let folder = new URL( "./", strona ); folder.href.startsWith( korzen ); folder = new URL( "../", folder ) ) {
		const rama = new URL( PLIK_RAMY, folder );
		if ( ( await Deno.stat( rama ).catch( () => null ) )?.isFile ) ramy.unshift( rama );
		if ( folder.href === korzen ) break;
	}
	return ramy;
}
