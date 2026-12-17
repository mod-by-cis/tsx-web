// @project-metadata
// Path: core/page/shell.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { GuidebarShell, type SiteGuide } from "../routes/guidebar.tsx";
import { Kotwice } from "../routes/anchors.ts";
import type { ImportMap } from "../config/importmap.ts";
import { LISTWY } from "./sticky-bars.ts";
import { START_KLIENTA } from "../paths/package.ts";
import { h } from "../preact/bridge.ts";
import type { ComponentChildren, VNode } from "../preact/types.ts";

export interface PageShellProps {
	title: string;
	/** język strony: <html lang="…"> */
	jezyk: string;
	css?: string;
	/** adres arkusza KaTeX; tylko na stronach, które używają Tex */
	katexCss?: string | undefined;
	importMap: ImportMap;
	guide: SiteGuide;
	adres: string;
	/** dodatkowy skrypt, np. samoczynne przeładowanie przy testach */
	headScript?: string | undefined;
	children?: ComponentChildren;
}

export function PageShell( { title, jezyk, css, katexCss, importMap, guide, adres, headScript, children }: PageShellProps ): VNode {
	const { Provider } = Kotwice();
	return (
		<html lang={jezyk}>
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>{title}</title>
				<link rel="icon" href="/favicon.ico" />
				{katexCss !== undefined && <link rel="stylesheet" href={katexCss} />}
				{/* CSS strony w warstwach shell < widget < route (core/page/styles.ts); /styles.css poza warstwami wygrywa */}
				{css && <style dangerouslySetInnerHTML={{ __html: css }} />}
				<link rel="stylesheet" href="/styles.css" />
				<script
					type="importmap"
					dangerouslySetInnerHTML={{ __html: JSON.stringify( importMap ) }}
				/>
				<script type="module" src={START_KLIENTA} />
				<script dangerouslySetInnerHTML={{ __html: LISTWY }} />
				{headScript !== undefined && <script dangerouslySetInnerHTML={{ __html: headScript }} />}
			</head>
			{/* świeży zbiór kotwic na każde renderowanie strony: unikalne id nagłówków */}
			<body>
				{/* nawigacja z eksportów `guide` stron (core/routes/guidebar.tsx); `adres` otwiera gałąź bieżącej strony */}
				<GuidebarShell guide={guide} adres={adres} />
				<Provider value={new Set()}>{children}</Provider>
			</body>
		</html>
	);
}
