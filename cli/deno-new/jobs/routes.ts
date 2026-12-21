/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/routes.ts
 * @module cli/deno-new/cli/jobs/routes
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { inProject } from "../../../../core/paths/project.ts";
import type { RouteInfo } from "../../../../core/server/start.tsx";
import { formatBilingual } from "./bilingual.ts";

/** Argument, z którym plik startowy projektu wypisuje mapę stron zamiast otwierać serwer (mod.ts). */
export const ROUTES_ARG = "routes";

/**
 * `routes` — mapa stron w terminalu. Strony muszą się wczytać z mapą importów projektu, a tę zna tylko
 * Deno uruchomione w folderze projektu. Dlatego polecenie odpala `deno run -A start.ts routes`:
 * silnik wczytuje strony tak samo jak przy starcie serwera (loadPages w core/server/start.tsx), wypisuje je (printRoutes)
 * i kończy: bez otwierania portu i bez przygotowania kodu przeglądarki.
 */
export async function runRoutes(): Promise<void> {
	const isFile = async ( file: string ) => ( await Deno.stat( file ).catch( () => null ) )?.isFile === true;
	const hasConfig = ( await isFile( "deno.json" ) ) || ( await isFile( "deno.jsonc" ) );
	const missing = !hasConfig ? "deno.json / deno.jsonc" : ( await isFile( "start.ts" ) ) ? null : "start.ts";
	if ( missing !== null ) {
		console.error(
			formatBilingual( [
				`No ${missing} here: run it in the project folder.`,
				`Nie ma tu ${missing}: uruchom w folderze projektu.`,
			] ),
		);
		Deno.exit( 1 );
	}
	const { code } = await new Deno.Command( Deno.execPath(), {
		args: [ "run", "-A", "start.ts", ROUTES_ARG ],
		stdin: "null",
	} ).spawn().status;
	if ( code !== 0 ) Deno.exit( code );
}

/**
 * Wypisuje strony, po jednej w wierszu, w równych kolumnach:
 *
 *   /                   Start           guide A    ramy: /
 *   /koty               Koty            guide B    ramy: /, koty   stan: koty
 *   /koty/czarne-koty   (Mój serwis)    —          ramy: /, koty   stan: koty
 *
 * Tytuł w nawiasie to domyślny z ConfigTSXWEB.toml (strona nie ma `title`). Ramy i stan to foldery
 * pod web/routes/ z plikami _layout.tsx i _state.ts, od zewnętrznego; „/” to sama web/routes/.
 */
export function printRoutes(
	routes: readonly RouteInfo[],
	defaultTitle: string,
): void {
	const root = inProject( "web/routes/" ).href;
	const folders = ( files: readonly URL[] ) =>
		files
			.map(
				( url ) =>
					decodeURIComponent(
						new URL( "./", url ).href.slice( root.length ).replace( /\/$/, "" ),
					) || "/",
			)
			.join( ", " );
	const rows = routes.map(
		( [ address, title, guide, layouts, states ] ) =>
			[
				address,
				title ?? `(${defaultTitle})`,
				guide === undefined ? "—" : `guide ${guide.pos}`,
				layouts.length === 0 ? "" : `ramy: ${folders( layouts )}`,
				states.length === 0 ? "" : `stan: ${folders( states )}`,
			] as const,
	);
	const widths = [ 0, 1, 2, 3 ].map( ( i ) => Math.max( 0, ...rows.map( ( row ) => row[i]?.length ?? 0 ) ) );
	for ( const row of rows ) {
		console.log(
			row
				.map( ( cell, i ) => cell.padEnd( widths[i] ?? 0 ) )
				.join( "   " )
				.trimEnd(),
		);
	}
	console.log();
	console.log(
		formatBilingual( [
			`${routes.length} pages. (…) = default title from ConfigTSXWEB.toml; ramy = _layout.tsx, stan = _state.ts, folders under web/routes/.`,
			`Stron: ${routes.length}. (…) = tytuł domyślny z ConfigTSXWEB.toml; ramy = _layout.tsx, stan = _state.ts, foldery pod web/routes/.`,
		] ),
	);
}
