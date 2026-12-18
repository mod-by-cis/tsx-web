// @project-metadata
// Path: core/routes/not-found.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { Fragment, h } from "../preact/bridge.ts";
import type { VNode } from "../preact/types.ts";

/**
 * Strona 404 generowana automatycznie: adres, którego nie ma, i mapa wszystkich stron
 * (drzewo plików index.tsx z web/routes — ta sama lista, z której core/server/start.tsx buduje adresy).
 */

export interface Error404PageNotFoundProps {
	/** adres, którego szukano */
	address: string;
	/** adresy wszystkich stron, np. ["/", "/dokumentacja", "/o-dokumentacji"] */
	pages: readonly string[];
}

export function Error404PageNotFound( { address, pages }: Error404PageNotFoundProps ): VNode {
	const existing = new Set( pages );
	return (
		<main class="page strona-404">
			<h1>404 — nie ma takiej strony</h1>
			<p>
				Pod adresem <code>{address}</code> nic nie ma. Dostępne strony:
			</p>
			<ul class="mapa-stron">
				<li>
					<PageLink address="/" existing={existing} />
					<Branch prefix="" pages={pages.filter( ( s ) => s !== "/" )} existing={existing} />
				</li>
			</ul>
		</main>
	);
}

/** Podstrony pod `prefix` (np. "/a" → "/a/b", "/a/c/d"), pogrupowane po kolejnym członie adresu. */
function Branch( { prefix, pages, existing }: { prefix: string; pages: readonly string[]; existing: ReadonlySet<string> } ) {
	const names = [ ...new Set( pages.map( ( s ) => s.slice( prefix.length + 1 ).split( "/", 1 )[0] ?? "" ) ) ];
	if ( names.length === 0 ) return null;
	return (
		<ul>
			{names.map( ( name ) => {
				const address = `${prefix}/${name}`;
				return (
					<li>
						<PageLink address={address} existing={existing} />
						<Branch prefix={address} pages={pages.filter( ( s ) => s.startsWith( `${address}/` ) )} existing={existing} />
					</li>
				);
			} )}
		</ul>
	);
}

/** Link do strony i jej plik; folder bez index.tsx (tylko pośredni człon adresu) — sam tekst. */
function PageLink( { address, existing }: { address: string; existing: ReadonlySet<string> } ) {
	const file = `web/routes${address === "/" ? "" : address}/index.tsx`;
	return existing.has( address )
		? (
			<>
				<a href={encodeURI( address )}>{address}</a> <span class="mapa-stron-plik">{file}</span>
			</>
		)
		: <span class="mapa-stron-folder">{address}</span>;
}
