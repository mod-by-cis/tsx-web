/**
 * @project-metadata
 * @path ./core/routes/branch-files.ts
 * @module core/routes/branch-files
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Pliki o danej nazwie w folderze strony i w folderach nad nim, aż do web/routes/.
 */

import { hostFs } from "../paths/fs.ts";
import { inProject } from "../paths/project.ts";

/**
 * Pliki o nazwie `name` w folderze strony i w każdym folderze nad nim, aż do web/routes/,
 * od zewnętrznego do wewnętrznego. Tak działają _layout.tsx i _state.ts: obejmują swój folder i wszystko pod nim.
 */
export async function branchFiles( pageFile: URL, name: string ): Promise<URL[]> {
	const root = inProject( "web/routes/" ).href;
	const found: URL[] = [];
	for (
		let folder = new URL( "./", pageFile );
		folder.href.startsWith( root );
		folder = new URL( "../", folder )
	) {
		const file = new URL( name, folder );
		if ( await hostFs().isFile( file ) ) found.unshift( file );
		if ( folder.href === root ) break;
	}
	return found;
}
