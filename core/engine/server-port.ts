// @project-metadata
// Path: core/engine/server-port.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Wolny port dla testów (`deno task czytaj-pisz`): 8000, a gdy jest zajęty — pierwszy wolny po nim.
 *
 * Tylko dla testów. W produkcji adres jest ustalony z góry, więc zajęty port ma zatrzymać serwer
 * błędem, a nie przenieść go po cichu pod inny adres.
 *
 * Serwer otwiera `deno serve`, a nie silnik. Port podaje mu zmienna środowiskowa, którą czyta tuż przed
 * otwarciem. Zmienna przetrwa restart po zmianie pliku, więc strona zostaje pod tym samym adresem.
 */
import { wDwochJezykach } from "../common/messages.ts";

const ZMIENNA = "Ende" in globalThis ? "ENDE_SERVE_ADDRESS" : "DENO_SERVE_ADDRESS";
const PIERWSZY = 8000;
const ILE_PROB = 100;

/** Wybiera wolny port i podaje go `deno serve`. */
export function wybierzWolnyPort(): void {
	const poczatek = Number( Deno.env.get( ZMIENNA )?.match( /^tcp:.*:(\d+)$/ )?.[1] ?? PIERWSZY );
	for ( let port = poczatek; port < poczatek + ILE_PROB; port++ ) {
		if ( !wolny( port ) ) continue;
		Deno.env.set( ZMIENNA, `tcp:0.0.0.0:${port}` );
		if ( port !== poczatek ) console.log( wDwochJezykach( [ `Port ${poczatek} is in use; using ${port}.`, `Port ${poczatek} jest zajęty; używam ${port}.` ] ) );
		return;
	}
	throw new Error(
		`\n${wDwochJezykach( [ `No free port from ${poczatek} to ${poczatek + ILE_PROB - 1}.`, `Brak wolnego portu od ${poczatek} do ${poczatek + ILE_PROB - 1}.` ] )}`,
	);
}

/** Sprawdza port, otwierając go na chwilę. PermissionDenied: port zarezerwowany przez system (zdarza się w Windows). */
function wolny( port: number ): boolean {
	try {
		Deno.listen( { port } ).close();
		return true;
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.AddrInUse || blad instanceof Deno.errors.PermissionDenied ) return false;
		throw blad;
	}
}
