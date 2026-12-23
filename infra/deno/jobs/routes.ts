/**
 * @project-metadata
 * @path ./infra/deno/jobs/routes.ts
 * @module infra/deno/jobs/routes
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Mapa stron w równych kolumnach, wypisywana przez plik startowy z argumentem routes.
 */

import { inProject } from "../../../core/paths/project.ts";
import type { RouteInfo } from "../../../core/server/start.tsx";
import { Lang } from "../config/config-msg.ts";
import { formatBilingual } from "./bilingual.ts";

/** Argument, z którym plik startowy projektu wypisuje mapę stron zamiast otwierać serwer (mod.ts). */
export const ROUTES_ARG = "routes";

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
	rawLang?: string,
): void {
	const lang = rawLang === Lang.En || rawLang === Lang.Pl ? rawLang : undefined;
	const layoutsLabel = lang === Lang.En ? "layouts" : "ramy";
	const stateLabel = lang === Lang.En ? "state" : "stan";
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
				layouts.length === 0 ? "" : `${layoutsLabel}: ${folders( layouts )}`,
				states.length === 0 ? "" : `${stateLabel}: ${folders( states )}`,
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
	const enSummary = `${routes.length} pages. (…) = default title from ConfigTSXWEB.toml; ${layoutsLabel} = _layout.tsx, ${stateLabel} = _state.ts, folders under web/routes/.`;
	const plSummary = `Stron: ${routes.length}. (…) = tytuł domyślny z ConfigTSXWEB.toml; ${layoutsLabel} = _layout.tsx, ${stateLabel} = _state.ts, foldery pod web/routes/.`;
	console.log(
		lang === Lang.En ? enSummary : lang === Lang.Pl ? plSummary : formatBilingual( [ enSummary, plSummary ] ),
	);
}
