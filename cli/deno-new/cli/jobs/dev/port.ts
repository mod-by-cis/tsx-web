/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/dev/port.ts
 * @module cli/deno-new/cli/jobs/dev/port
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Wolny port dla testów (`deno task dev`): 8000, a gdy jest zajęty — pierwszy wolny po nim.
 *
 * Tylko dla testów. W produkcji adres jest ustalony z góry, więc zajęty port ma zatrzymać serwer
 * błędem, a nie przenieść go po cichu pod inny adres.
 *
 * Serwer otwiera `deno serve`, a nie silnik. Port podaje mu zmienna środowiskowa, którą czyta tuż przed
 * otwarciem. Zmienna przetrwa restart po zmianie pliku, więc strona zostaje pod tym samym adresem.
 */
import { formatBilingual } from "../bilingual.ts";

const SERVE_ADDRESS_VAR = "Ende" in globalThis ? "ENDE_SERVE_ADDRESS" : "DENO_SERVE_ADDRESS";
const FIRST_PORT = 8000;
const MAX_ATTEMPTS = 100;

/** Wybiera wolny port i podaje go `deno serve`. */
export function pickFreePort(): void {
	const startPort = Number(
		Deno.env.get( SERVE_ADDRESS_VAR )?.match( /^tcp:.*:(\d+)$/ )?.[1] ?? FIRST_PORT,
	);
	for ( let port = startPort; port < startPort + MAX_ATTEMPTS; port++ ) {
		if ( !isFree( port ) ) continue;
		Deno.env.set( SERVE_ADDRESS_VAR, `tcp:0.0.0.0:${port}` );
		if ( port !== startPort ) {
			console.log(
				formatBilingual( [
					`Port ${startPort} is in use; using ${port}.`,
					`Port ${startPort} jest zajęty; używam ${port}.`,
				] ),
			);
		}
		return;
	}
	throw new Error(
		`\n${formatBilingual( [ `No free port from ${startPort} to ${startPort + MAX_ATTEMPTS - 1}.`, `Brak wolnego portu od ${startPort} do ${startPort + MAX_ATTEMPTS - 1}.` ] )}`,
	);
}

/** Sprawdza port, otwierając go na chwilę. PermissionDenied: port zarezerwowany przez system (zdarza się w Windows). */
function isFree( port: number ): boolean {
	try {
		Deno.listen( { port } ).close();
		return true;
	} catch ( error ) {
		if (
			error instanceof Deno.errors.AddrInUse
			|| error instanceof Deno.errors.PermissionDenied
		) return false;
		throw error;
	}
}
