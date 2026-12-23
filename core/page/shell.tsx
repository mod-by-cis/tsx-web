/**
 * @project-metadata
 * @path ./core/page/shell.tsx
 * @module core/page/shell
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description PageShell: szkielet strony HTML (head, CSS w warstwach, import map, skrypty, nawigacja).
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { GuidebarShell, type SiteGuide } from "../routes/guidebar.tsx";
import { Anchors } from "../routes/anchors.ts";
import type { ImportMap } from "../config/importmap.ts";
import { STICKY_BARS } from "./sticky-bars.ts";
import { THEME_MODE } from "./theme-mode.ts";
import { BROWSER_START } from "../paths/package.ts";
import { h } from "../preact/bridge.ts";
import { DEV_ATTR, DevWarnings } from "./dev-notices.ts";
import type { ComponentChildren, VNode } from "../preact/types.ts";

export interface PageShellProps {
	title: string;
	/** język strony: <html lang="…"> */
	language: string;
	css?: string;
	/** adres arkusza KaTeX; tylko na stronach, które używają Tex */
	katexCss?: string | undefined;
	importMap: ImportMap;
	guide: SiteGuide;
	address: string;
	/** dodatkowy skrypt, np. samoczynne przeładowanie przy testach */
	headScript?: string | undefined;
	/** tryb dev (core/server/mode.ts): atrybut na <html> i pasek ostrzeżeń z [dev] warn-only */
	dev?: boolean;
	warnings?: readonly string[];
	children?: ComponentChildren;
}

export function PageShell( { title, language, css, katexCss, importMap, guide, address, headScript, dev = false, warnings = [], children }: PageShellProps ): VNode {
	const { Provider } = Anchors();
	return (
		<html lang={language} {...( dev ? { [DEV_ATTR]: "" } : {} )}>
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>{title}</title>
				{/* motyw jasny/ciemny przed CSS i treścią: bez mignięcia niewybranego motywu (core/page/theme-mode.ts) */}
				<script dangerouslySetInnerHTML={{ __html: THEME_MODE }} />
				<link rel="icon" href="/favicon.ico" />
				{katexCss !== undefined && <link rel="stylesheet" href={katexCss} />}
				{/* CSS strony w warstwach shell < element < fragment < layout < route (core/page/styles.ts); /styles.css poza warstwami wygrywa */}
				{css && <style dangerouslySetInnerHTML={{ __html: css }} />}
				<link rel="stylesheet" href="/styles.css" />
				<script
					type="importmap"
					dangerouslySetInnerHTML={{ __html: JSON.stringify( importMap ) }}
				/>
				<script type="module" src={BROWSER_START} />
				<script dangerouslySetInnerHTML={{ __html: STICKY_BARS }} />
				{headScript !== undefined && <script dangerouslySetInnerHTML={{ __html: headScript }} />}
			</head>
			{/* świeży zbiór kotwic na każde renderowanie strony: unikalne id nagłówków */}
			<body>
				{dev && <DevWarnings warnings={warnings} />}
				{/* nawigacja z eksportów `guide` stron (core/routes/guidebar.tsx); `address` otwiera gałąź bieżącej strony */}
				<GuidebarShell guide={guide} address={address} />
				<Provider value={new Set()}>{children}</Provider>
			</body>
		</html>
	);
}
