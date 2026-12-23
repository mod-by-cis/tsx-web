/**
 * @project-metadata
 * @path ./core/routes/parts-overview.tsx
 * @module core/routes/parts-overview
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Strona /__parts w trybie dev: tabela części i ich podglądy.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { Fragment, h } from "../preact/bridge.ts";
import type { ComponentChildren, VNode } from "../preact/types.ts";
import { ErrorBoundary } from "../page/error-boundary.ts";
import { getPart, isPart, type PartAddress } from "../page/parts.ts";
import { hostFs } from "../paths/fs.ts";
import { projectRoot } from "../paths/project.ts";
import { importFile } from "../paths/import-file.ts";

/**
 * Strona /__parts w trybie dev (core/server/mode.ts): wszystkie części, których używają strony i ich ramy,
 * z podglądem. Adres zaczyna się od „_”, więc nie zderzy się z żadną stroną projektu (taki folder nie jest adresem),
 * a dwa podkreślenia mówią, że należy do silnika, tak jak /__reload.
 */
export const PARTS_PATH = "/__parts";

/** Rodzaj części: końcówka pliku projektu albo część paczki. */
export type PartKind = "element" | "fragment" | "pipe" | "hydration" | "paczka";

/** Pliki projektu, które są częściami, po końcówce nazwy (core/page/styles.ts zna te same). */
const PROJECT_KINDS = [
	[ "element", /\.elements?\.tsx$/ ],
	[ "fragment", /\.fragments?\.tsx$/ ],
	[ "pipe", /\.pipes?\.tsx$/ ],
	[ "hydration", /\.hydration\.tsx$/ ],
] as const satisfies readonly (readonly [ PartKind, RegExp ])[];

/** Część na liście: [rodzaj, plik albo adres importu, strony, które jej używają, czy ma CSS, podgląd]. */
export type PartRow = readonly [ kind: PartKind, name: string, pages: readonly string[], hasCss: boolean, preview: (() => ComponentChildren) | undefined ];

/**
 * Zbiera części z grafów importów stron: [adres strony, moduły jej grafu]. Podgląd to eksport `preview`
 * pliku części, funkcja bez argumentów zwracająca przykład użycia:
 *
 *   export const preview = () => <Karta>przykładowa treść</Karta>;
 */
export async function collectParts( pages: readonly (readonly [ address: string, used: readonly string[] ])[] ): Promise<PartRow[]> {
	const users = new Map<string, string[]>();
	for ( const [ address, used ] of pages ) {
		for ( const url of used ) {
			const kind = isPart( url ) ? "paczka" : PROJECT_KINDS.find( ( [ , file ] ) => file.test( url ) )?.[0];
			if ( kind === undefined ) continue;
			users.set( url, [ ...users.get( url ) ?? [], address ] );
		}
	}
	const rows: PartRow[] = [];
	for ( const [ url, addresses ] of users ) {
		if ( isPart( url ) ) {
			rows.push( [ "paczka", url, addresses, getPart( url as PartAddress )[0].length > 0, undefined ] );
			continue;
		}
		const kind = PROJECT_KINDS.find( ( [ , file ] ) => file.test( url ) )?.[0] ?? "element";
		const hasCss = await hostFs().isFile( new URL( url.replace( /\.tsx$/, ".css" ) ) );
		const module = await importFile<{ preview?: unknown }>( new URL( url ) );
		const preview = typeof module.preview === "function" ? module.preview as () => ComponentChildren : undefined;
		rows.push( [ kind, decodeURIComponent( url.slice( projectRoot().length ) ), addresses, hasCss, preview ] );
	}
	const order: readonly PartKind[] = [ "element", "fragment", "pipe", "hydration", "paczka" ];
	return rows.toSorted( ( [ k1, n1 ], [ k2, n2 ] ) => order.indexOf( k1 ) - order.indexOf( k2 ) || n1.localeCompare( n2 ) );
}

/** Treść strony /__parts: tabela części, a pod nią podgląd każdej, która eksportuje `preview`, w osobnej ErrorBoundary. */
export function PartsOverview( { rows }: { rows: readonly PartRow[] } ): VNode {
	const withPreview = rows.filter( ( [ , , , , preview ] ) => preview !== undefined );
	return (
		<main data-parts-overview style="padding:1rem;font:15px/1.5 system-ui,sans-serif">
			<h1>Części projektu ({rows.length})</h1>
			<p>
				Tylko w <code>deno task dev</code>. Podgląd ma część, której plik eksportuje <code>preview</code>, np. <code>{"export const preview = () => <Karta>treść</Karta>;"}</code>
			</p>
			<table style="border-collapse:collapse">
				<thead>
					<tr>
						{[ "rodzaj", "plik / adres importu", "strony", "CSS", "podgląd" ].map( ( t ) => (
							<th key={t} style="text-align:left;padding:.25rem .75rem;border-bottom:2px solid #888">{t}</th>
						) )}
					</tr>
				</thead>
				<tbody>
					{rows.map( ( [ kind, name, pages, hasCss, preview ] ) => (
						<tr key={name}>
							<td style="padding:.25rem .75rem">{kind}</td>
							<td style="padding:.25rem .75rem">
								<code>{name}</code>
							</td>
							<td style="padding:.25rem .75rem">
								{pages.map( ( a, i ) => (
									<Fragment key={a}>
										{i > 0 && ", "}
										<a href={a}>{a}</a>
									</Fragment>
								) )}
							</td>
							<td style="padding:.25rem .75rem">{hasCss ? "tak" : "—"}</td>
							<td style="padding:.25rem .75rem">{preview === undefined ? "—" : <a href={`#${anchor( name )}`}>tak</a>}</td>
						</tr>
					) )}
				</tbody>
			</table>
			{withPreview.map( ( [ kind, name, , , preview ] ) => (
				<section key={name} id={anchor( name )} style="margin-top:2rem">
					<h2 style="font-size:1.1rem">
						{kind}: <code>{name}</code>
					</h2>
					<div style="border:1px dashed #888;padding:1rem">
						<ErrorBoundary name={name}>{preview && <Preview run={preview} />}</ErrorBoundary>
					</div>
				</section>
			) )}
		</main>
	);
}

/** Woła `preview` dopiero przy rysowaniu, wewnątrz ErrorBoundary: błąd w samym `preview` też zostaje w ramce. */
function Preview( { run }: { run: () => ComponentChildren } ): ComponentChildren {
	return run();
}

const anchor = ( name: string ) => `part-${name.replace( /[^\p{L}\p{N}]+/gu, "-" )}`;
