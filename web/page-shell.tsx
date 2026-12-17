// @project-metadata
// Path: web/page-shell.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { GuidebarShell, type MenuSerwisu } from "./guidebar-shell.tsx";
import { Kotwice } from "./heading-anchors.ts";
import type { ImportMap } from "./importmap.ts";
import { LISTWY } from "./listwy.ts";
import { START_KLIENTA } from "./package.ts";
import { h } from "./preact.ts";
import { PRZELADUJ, SKRYPT } from "./refresh.ts";
import type { ComponentChildren, VNode } from "./types.ts";

export interface PageShellProps {
	title: string;
	/** język strony: <html lang="…"> */
	jezyk: string;
	css?: string;
	/** adres arkusza KaTeX; tylko na stronach, które używają Tex */
	katexCss?: string | undefined;
	importMap: ImportMap;
	menu: MenuSerwisu;
	adres: string;
	children?: ComponentChildren;
}

export function PageShell( { title, jezyk, css, katexCss, importMap, menu, adres, children }: PageShellProps ): VNode {
	const { Provider } = Kotwice();
	return (
		<html lang={jezyk}>
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>{title}</title>
				<link rel="icon" href="/favicon.ico" />
				{katexCss !== undefined && <link rel="stylesheet" href={katexCss} />}
				{/* CSS strony w warstwach shell < widget < route (web/style.ts); /styles.css poza warstwami wygrywa */}
				{css && <style dangerouslySetInnerHTML={{ __html: css }} />}
				<link rel="stylesheet" href="/styles.css" />
				<script
					type="importmap"
					dangerouslySetInnerHTML={{ __html: JSON.stringify( importMap ) }}
				/>
				<script type="module" src={START_KLIENTA} />
				<script dangerouslySetInnerHTML={{ __html: LISTWY }} />
				{PRZELADUJ && <script dangerouslySetInnerHTML={{ __html: SKRYPT }} />}
			</head>
			{/* świeży zbiór kotwic na każde renderowanie strony: unikalne id nagłówków */}
			<body>
				{/* menu z eksportów `menu` stron (web/guidebar-shell.tsx); `adres` otwiera gałąź bieżącej strony */}
				<GuidebarShell menu={menu} adres={adres} />
				<Provider value={new Set()}>{children}</Provider>
			</body>
		</html>
	);
}
