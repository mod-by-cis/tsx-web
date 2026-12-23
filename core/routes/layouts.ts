/**
 * @project-metadata
 * @path ./core/routes/layouts.ts
 * @module core/routes/layouts
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Ramy (_layout.tsx) w folderach trasy, od zewnętrznej do wewnętrznej.
 */

import { branchFiles } from "./branch-files.ts";

/** Plik ramy w folderze trasy. Folder zaczynający się od „_” nie jest adresem, więc nazwa nie koliduje ze stroną. */
export const LAYOUT_FILE = "_layout.tsx";

/**
 * Ramy strony: pliki _layout.tsx w folderze jej index.tsx i w każdym folderze nad nim, aż do web/routes/,
 * od zewnętrznej (web/routes/_layout.tsx) do wewnętrznej. Rama obejmuje swoją stronę i strony pod nią:
 *
 *   export default function Rama( { children } ) { return <div class="dokumentacja">{children}</div>; }
 */
export function findLayouts( pageFile: URL ): Promise<URL[]> {
	return branchFiles( pageFile, LAYOUT_FILE );
}
