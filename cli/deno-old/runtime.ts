/**
 * @project-metadata
 * @path ./cli/deno-old/runtime.ts
 * @module cli/deno-old/runtime
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Punkt podłączenia środowiska uruchomieniowego Deno dla mod.ts.
 */

/** Katalog główny paczki — przy zmianie głębokości folderu runtime poprawiasz tylko `../../` tutaj. */
export const PACKAGE_ROOT = new URL( "../../", import.meta.url );

export type ServerAddress = Deno.Addr;

export { exportPages } from "./export.ts";
export { pickFreePort } from "./dev/port.ts";
export { printRoutes, ROUTES_ARG } from "./routes.ts";
export { DOCTOR_ARG } from "./doctor/report.ts";
export { runSiteChecks } from "./doctor/site-checks.ts";
export { RELOAD, RELOAD_SCRIPT, RELOAD_STREAM_PATH, reloadStream } from "./dev/reload.ts";
export { onOpen } from "./servers/sign-in.ts";

export function getArgs(): readonly string[] {
	return Deno.args;
}

export function exit( code = 0 ): never {
	Deno.exit( code );
}

export async function runCli(
	args: readonly string[] = Deno.args,
): Promise<never> {
	const { runCommand } = await import( "./command.ts" );
	await runCommand( args );
	// koniec wprost: na Windows po `list` proces sam się nie kończył, choć wszystko było już wypisane
	Deno.exit( 0 );
}
