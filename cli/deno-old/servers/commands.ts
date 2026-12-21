/**
 * @project-metadata
 * @path ./cli/deno-old/servers/commands.ts
 * @module cli/deno-old/servers/commands
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { localPackage } from "../init/local-package.ts";
import { formatBilingual } from "../bilingual.ts";
import { runningServers, type ServerEntry } from "./register.ts";

/** `list` — działające serwery tsx-web. */
export function printServers(): void {
	const servers = runningServers();
	console.log(
		formatBilingual( [
			`Running tsx-web servers: ${servers.length}`,
			`Działające serwery tsx-web: ${servers.length}`,
		] ),
	);
	for ( const server of servers ) console.log( describe( server ) );
	if ( servers.length === 0 ) return;
	console.log(
		`\n${formatBilingual( [ "To stop one server (by port) or all:", "Aby zatrzymać jeden serwer (według portu) albo wszystkie:" ] )}`,
	);
	// pełne polecenie, gotowe do skopiowania w bieżącym folderze
	const localPath = localPackage( Deno.cwd() );
	for ( const which of [ servers[0]?.port, "all" ] ) {
		console.log(
			`    deno run -A ${localPath === null ? "jsr:@cis/tsx-web" : `${localPath}/mod.ts`} stop ${which}`,
		);
	}
}

/** `stop <port>` albo `stop all`. Zatrzymuje tylko serwery ze spisu; sam `stop` niczego nie zatrzymuje, tylko je wypisuje. */
export async function stopServers( which?: string ): Promise<void> {
	if ( which === undefined ) return printServers();
	const selected = runningServers().filter(
		( { port } ) => which === "all" || String( port ) === which,
	);
	if ( selected.length === 0 ) {
		console.error(
			formatBilingual( [
				`No running tsx-web server: ${which}`,
				`Nie ma działającego serwera tsx-web: ${which}`,
			] ),
		);
		Deno.exit( 1 );
	}
	// SIGKILL: po SIGTERM `--watch` zostaje przy życiu i wznawia serwer po zapisaniu pliku
	for ( const { pid } of selected ) Deno.kill( pid, "SIGKILL" );
	const left = await remaining( selected );
	for ( const server of selected ) {
		const result = left.has( server.pid ) ? "! still running / nadal działa" : "- stopped / zatrzymano";
		console.log( `${result}${describe( server )}` );
	}
	if ( left.size > 0 ) Deno.exit( 1 );
}

/** PID-y, które działają mimo zatrzymania; czeka na koniec procesów najwyżej 2 sekundy. */
async function remaining(
	selected: readonly ServerEntry[],
): Promise<ReadonlySet<number>> {
	const pids = new Set( selected.map( ( { pid } ) => pid ) );
	for ( let attempt = 0;; attempt++ ) {
		const alive = new Set(
			runningServers()
				.map( ( { pid } ) => pid )
				.filter( ( pid ) => pids.has( pid ) ),
		);
		if ( alive.size === 0 || attempt === 20 ) return alive;
		await new Promise( ( resolve ) => setTimeout( resolve, 100 ) );
	}
}

const describe = ( { pid, port, testing, project }: ServerEntry ): string =>
	`    ${port}  ${testing ? "testing / testy            " : "fixed address / stały adres"}  PID ${pid}  ${project}`;
