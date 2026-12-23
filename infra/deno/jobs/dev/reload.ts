/**
 * @project-metadata
 * @path ./infra/deno/jobs/dev/reload.ts
 * @module infra/deno/jobs/dev/reload
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Samoczynne przeładowanie strony po restarcie serwera w deno task dev (RELOAD).
 */

/** Samoczynne przeładowanie strony po restarcie serwera (deno task dev). */
export const RELOAD = Deno.env.get( "RELOAD" ) === "1";

/** Adres, pod którym przeglądarka czeka na restart serwera. */
export const RELOAD_STREAM_PATH = "/__reload";

/** Inny przy każdym uruchomieniu serwera. */
const RUN_ID = crypto.randomUUID();

/** Strumień SSE: identyfikator uruchomienia; połączenie zostaje otwarte aż do restartu. */
export const reloadStream = () =>
	new Response(
		new ReadableStream( {
			start( k ) {
				k.enqueue( new TextEncoder().encode( `retry: 300\ndata: ${RUN_ID}\n\n` ) );
			},
		} ),
		{
			headers: {
				"content-type": "text/event-stream",
				"cache-control": "no-cache",
			},
		},
	);

/** Skrypt dla przeglądarki: inny identyfikator po ponownym połączeniu → przeładuj. */
export const RELOAD_SCRIPT = `(()=>{let id;new EventSource("${RELOAD_STREAM_PATH}").onmessage=(e)=>{if(id&&id!==e.data)location.reload();id=e.data;};})();`;
