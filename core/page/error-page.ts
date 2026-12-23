/**
 * @project-metadata
 * @path ./core/page/error-page.ts
 * @module core/page/error-page
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Strona błędu trybu dev (start serwera, rysowanie strony).
 */

import { shellCss } from "./styles.ts";

const escape = ( text: string ) => text.replaceAll( "&", "&amp;" ).replaceAll( "<", "&lt;" ).replaceAll( ">", "&gt;" ).replaceAll( '"', "&quot;" );

/**
 * Strona błędu trybu dev (core/server/mode.ts): komunikat, plik i ślad stosu.
 * Należy do silnika: składa ją zwykły napis i ma tylko CSS powłoki, bez ram, stylów i Preacta projektu,
 * bo to one mogą być zepsute. `headScript` (przeładowanie) sprawia, że po poprawce strona wraca sama.
 *
 * `address`: adres strony, której rysowanie się wysypało; bez niego to błąd przy starcie serwera.
 */
export function errorPage( error: unknown, headScript: string | undefined, address?: string ): string {
	const heading = address === undefined ? "Błąd przy starcie serwera" : `Błąd przy rysowaniu strony ${address}`;
	const message = error instanceof Error ? error.message : String( error );
	const stack = error instanceof Error && error.stack !== undefined ? error.stack : message;
	return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape( heading )}</title>
<style>${shellCss()}
[data-error-page]{max-width:60rem;margin:2rem auto;padding:0 1rem;font:15px/1.5 system-ui,sans-serif;color:#5c0a0a}
[data-error-page] h1{font-size:1.4rem;border-bottom:3px solid #c81e1e;padding-bottom:.25rem}
[data-error-page] pre{background:#fde8e8;border:1px solid #c81e1e;border-radius:.4rem;padding:1rem;overflow:auto;white-space:pre-wrap}
</style>
${headScript === undefined ? "" : `<script>${headScript}</script>`}
</head>
<body>
<main data-error-page>
<h1>${escape( heading )}</h1>
<p><strong>${escape( message )}</strong></p>
<pre>${escape( stack )}</pre>
<p>Po zapisaniu poprawki strona przeładuje się sama.</p>
</main>
</body>
</html>`;
}
