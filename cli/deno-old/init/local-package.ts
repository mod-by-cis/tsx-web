/**
 * @project-metadata
 * @path ./cli/deno-old/init/local-package.ts
 * @module cli/deno-old/init/local-package
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description .
 * Wpis `links` projektu, gdy `init` działa z plików na dysku: ścieżka z folderu projektu do folderu
 * paczki, np. "../tsxr". Dzięki niemu Deno bierze paczkę z dysku, a nie z JSR, gdzie tej wersji może
 * jeszcze nie być. `null`, gdy `init` pochodzi z JSR albo gdy foldery leżą na różnych dyskach Windows,
 * między którymi ścieżki względnej nie ma.
 */
import { PACKAGE_ROOT } from "../runtime.ts";

export function localPackage( directory: string ): string | null {
	if ( PACKAGE_ROOT.protocol !== "file:" ) return null;
	const windows = Deno.build.os === "windows";
	const packageSegments = segments( decodeURIComponent( PACKAGE_ROOT.pathname ) );
	const projectSegments = segments(
		windows ? directory.replaceAll( "\\", "/" ) : directory,
	);
	// Windows nie rozróżnia wielkości liter w ścieżkach
	const equal = ( a: string | undefined, b: string | undefined ): boolean => windows ? a?.toLowerCase() === b?.toLowerCase() : a === b;
	if ( windows && !equal( packageSegments[0], projectSegments[0] ) ) return null;
	let shared = 0;
	while (
		shared < Math.min( packageSegments.length, projectSegments.length )
		&& equal( packageSegments[shared], projectSegments[shared] )
	) shared++;
	const up = projectSegments.slice( shared ).map( () => ".." );
	return [
		...( up.length > 0 ? up : [ "." ] ),
		...packageSegments.slice( shared ),
	].join( "/" );
}

const segments = ( path: string ): string[] => path.split( "/" ).filter( ( segment ) => segment !== "" );
