// @project-metadata
// Path: core/routes/layouts.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { inProject } from "../paths/project.ts";

/** Plik ramy w folderze trasy. Folder zaczynający się od „_” nie jest adresem, więc nazwa nie koliduje ze stroną. */
export const LAYOUT_FILE = "_layout.tsx";

/**
 * Ramy strony: pliki _layout.tsx w folderze jej index.tsx i w każdym folderze nad nim, aż do web/routes/,
 * od zewnętrznej (web/routes/_layout.tsx) do wewnętrznej. Rama obejmuje swoją stronę i strony pod nią:
 *
 *   export default function Rama( { children } ) { return <div class="dokumentacja">{children}</div>; }
 */
export async function findLayouts( pageFile: URL ): Promise<URL[]> {
	const root = inProject( "web/routes/" ).href;
	const layouts: URL[] = [];
	for ( let folder = new URL( "./", pageFile ); folder.href.startsWith( root ); folder = new URL( "../", folder ) ) {
		const layout = new URL( LAYOUT_FILE, folder );
		if ( ( await Deno.stat( layout ).catch( () => null ) )?.isFile ) layouts.unshift( layout );
		if ( folder.href === root ) break;
	}
	return layouts;
}
