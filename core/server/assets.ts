/**
 * @project-metadata
 * @path ./core/server/assets.ts
 * @module core/server/assets
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Podaje pliki z katalogu (np. web/assets/) takie, jakie są.
 */

import type { MiddlewareHandler } from "@hono/hono";
import { hostFs } from "../paths/fs.ts";

/**
 * Podaje pliki z podanego katalogu (np. web/assets/: obrazy, czcionki, style) przez adapter `HostFs`.
 * Ścieżka katalogu jest adresem URL (zwykle względem import.meta.url), więc nie zależy
 * od katalogu roboczego. Zapytanie spoza katalogu (np. /../deno.json) → dalej (404).
 * `cache-control: no-cache`: przeglądarka zawsze pyta o świeżą wersję — edycja na żywo.
 */
export function serveAssets( directory: URL ): MiddlewareHandler {
	const base = directory.href.endsWith( "/" ) ? directory : new URL( directory.href + "/" );
	return async ( c, next ) => {
		const file = new URL( "." + c.req.path, base );
		if ( !file.href.startsWith( base.href ) ) return await next();
		const readable = await hostFs().openFileStream( file );
		if ( readable === null ) return await next();
		return c.body( readable, 200, {
			"content-type": contentType( file.pathname ),
			"cache-control": "no-cache",
		} );
	};
}

const CONTENT_TYPES: Readonly<Record<string, string>> = {
	css: "text/css; charset=utf-8",
	js: "text/javascript; charset=utf-8",
	json: "application/json; charset=utf-8",
	html: "text/html; charset=utf-8",
	txt: "text/plain; charset=utf-8",
	svg: "image/svg+xml",
	ico: "image/x-icon",
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	webp: "image/webp",
	gif: "image/gif",
	woff2: "font/woff2",
	woff: "font/woff",
	ttf: "font/ttf",
	pdf: "application/pdf",
};

function contentType( path: string ): string {
	const dot = path.lastIndexOf( "." );
	return (
		( dot >= 0 ? CONTENT_TYPES[path.slice( dot + 1 ).toLowerCase()] : undefined )
			?? "application/octet-stream"
	);
}
