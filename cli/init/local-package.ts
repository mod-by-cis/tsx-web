// @project-metadata
// Path: cli/init/local-package.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Wpis `links` projektu, gdy `init` działa z plików na dysku: ścieżka z folderu projektu do folderu
 * paczki, np. "../tsxr". Dzięki niemu Deno bierze paczkę z dysku, a nie z JSR, gdzie tej wersji może
 * jeszcze nie być. `null`, gdy `init` pochodzi z JSR albo gdy foldery leżą na różnych dyskach Windows,
 * między którymi ścieżki względnej nie ma.
 */
export function lokalnaPaczka( katalog: string ): string | null {
	if ( !import.meta.url.startsWith( "file:" ) ) return null;
	const windows = Deno.build.os === "windows";
	const paczka = czlony( decodeURIComponent( new URL( "../..", import.meta.url ).pathname ) );
	const projekt = czlony( windows ? katalog.replaceAll( "\\", "/" ) : katalog );
	// Windows nie rozróżnia wielkości liter w ścieżkach
	const rowne = ( a: string | undefined, b: string | undefined ): boolean => windows ? a?.toLowerCase() === b?.toLowerCase() : a === b;
	if ( windows && !rowne( paczka[0], projekt[0] ) ) return null;
	let wspolne = 0;
	while ( wspolne < Math.min( paczka.length, projekt.length ) && rowne( paczka[wspolne], projekt[wspolne] ) ) wspolne++;
	const wgore = projekt.slice( wspolne ).map( () => ".." );
	return [ ...( wgore.length > 0 ? wgore : [ "." ] ), ...paczka.slice( wspolne ) ].join( "/" );
}

const czlony = ( sciezka: string ): string[] => sciezka.split( "/" ).filter( ( czlon ) => czlon !== "" );
