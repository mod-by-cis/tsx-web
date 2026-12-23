/**
 * @project-metadata
 * @path ./infra/deno/jobs/servers/list.ts
 * @module infra/deno/jobs/servers/list
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie list: wypisuje działające serwery tsx-web.
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { localPackage } from "../init/run.ts";
import { printDryRun } from "../shared.ts";
import { runningServers, type ServerEntry } from "./register.ts";

const describeServer = (
	{ pid, port, testing, project }: ServerEntry,
	t: ( en: string, pl: string ) => string,
): string => `    ${port}  ${testing ? t( "testing      ", "testy        " ) : t( "fixed address", "stały adres  " )}  PID ${pid}  ${project}`;

export const runListServersJob: CommandHandler = ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	if ( prepared.dryRun ) {
		printDryRun( "list", prepared, {} );
		return;
	}
	const servers = runningServers();
	console.log(
		t(
			`Running tsx-web servers: ${servers.length}`,
			`Działające serwery tsx-web: ${servers.length}`,
		),
	);
	for ( const server of servers ) console.log( describeServer( server, t ) );
	if ( servers.length === 0 ) return;
	console.log(
		`\n${t( "To stop one server (by port) or all:", "Aby zatrzymać jeden serwer (według portu) albo wszystkie:" )}`,
	);
	const localPath = localPackage( Deno.cwd() );
	const target = localPath === null ? "jsr:@cis/tsx-web" : `${localPath}/mod.ts`;
	for ( const which of [ servers[0]?.port, "all" ] ) {
		console.log( `    deno run -A ${target} stop ${which}` );
	}
};
