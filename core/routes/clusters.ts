/**
 * @project-metadata
 * @path ./core/routes/clusters.ts
 * @module core/routes/clusters
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Pliki _cluster.ts w web/routes/: nazwy grup nawigacji, które nie są stronami.
 */

/**
 * Plik z nazwą grupy bez własnej strony. Może leżeć w dowolnym folderze web/routes/ (zwykle w folderze grupy);
 * o tym, którą grupę nazywa, decyduje jego `pos`, a nie folder:
 *
 *   // web/routes/elements/_cluster.ts
 *   import { RoutesCluster } from "@cis/tsx-web/routes/guidebar";
 *   export const cluster = RoutesCluster( { pos: "B", name: "Elementy", tag: "2" } );
 */
import { hostFs } from "../paths/fs.ts";

export const CLUSTER_FILE = "_cluster.ts";

/** Wszystkie pliki _cluster.ts pod `directory`; foldery zaczynające się od „_” są pomijane (jak przy szukaniu stron). */
export async function* findClusters( directory: URL ): AsyncGenerator<URL> {
	for await ( const entry of hostFs().readDir( directory ) ) {
		if ( entry.isFile && entry.name === CLUSTER_FILE ) yield new URL( CLUSTER_FILE, directory );
		else if ( entry.isDirectory && !entry.name.startsWith( "_" ) ) yield* findClusters( new URL( `${encodeURIComponent( entry.name )}/`, directory ) );
	}
}
