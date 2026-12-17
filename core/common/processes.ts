// @project-metadata
// Path: core/common/processes.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Spis działających serwerów tsx-web na tym komputerze, dla poleceń `list` i `stop`.
 *
 * Każdy serwer ma w folderze użytkownika dwa pliki: <PID>.json z opisem i <PID>.lock, na którym trzyma
 * blokadę. Blokadę zdejmuje system, gdy proces się kończy, także nagle. Dlatego:
 *
 *   blokada zajęta → serwer działa i na pewno jest to tsx-web, a nie obcy program z tym samym numerem
 *   blokada wolna  → serwera już nie ma; jego pliki są usuwane
 *
 * Nic z tego nie jest widoczne przez sieć.
 */

/** Opis jednego serwera. `testy`: port dobrany sam (`czytaj-pisz`); inaczej adres stały. */
export interface Proces {
	readonly pid: number;
	readonly port: number;
	readonly testy: boolean;
	readonly projekt: string;
}

/** Blokada tego procesu; zmienna trzyma plik otwarty, dopóki serwer działa. */
let blokada: Deno.FsFile | undefined;

/** Wpisuje ten proces do spisu. Bez folderu użytkownika (np. w kontenerze) spisu nie ma. */
export function zapiszProces( proces: Proces ): void {
	const folder = folderSpisu();
	if ( folder === null ) return;
	Deno.mkdirSync( folder, { recursive: true } );
	blokada = Deno.openSync( `${folder}/${proces.pid}.lock`, { create: true, write: true } );
	blokada.lockSync( true );
	Deno.writeTextFileSync( `${folder}/${proces.pid}.json`, JSON.stringify( proces ) );
}

/** Serwery, które teraz działają, według portu. */
export function dzialajaceProcesy(): Proces[] {
	const folder = folderSpisu();
	if ( folder === null ) return [];
	const procesy: Proces[] = [];
	for ( const nazwa of opisy( folder ) ) {
		if ( dziala( `${folder}/${nazwa}.lock` ) ) procesy.push( JSON.parse( Deno.readTextFileSync( `${folder}/${nazwa}.json` ) ) );
		else for ( const typ of [ "json", "lock" ] as const ) Deno.removeSync( `${folder}/${nazwa}.${typ}` );
	}
	return procesy.sort( ( a, b ) => a.port - b.port );
}

/** Czy ktoś trzyma blokadę na tym pliku. */
function dziala( plik: string ): boolean {
	using uchwyt = Deno.openSync( plik, { create: true, write: true } );
	return !uchwyt.tryLockSync( true );
}

/** Nazwy wpisów (PID) w folderze spisu; folderu może jeszcze nie być. */
function opisy( folder: string ): string[] {
	try {
		return [ ...Deno.readDirSync( folder ) ].flatMap( ( { name } ) => name.endsWith( ".json" ) ? [ name.slice( 0, -5 ) ] : [] );
	} catch ( blad ) {
		if ( blad instanceof Deno.errors.NotFound ) return [];
		throw blad;
	}
}

function folderSpisu(): string | null {
	const dom = Deno.env.get( Deno.build.os === "windows" ? "LOCALAPPDATA" : "HOME" );
	if ( dom === undefined ) return null;
	return Deno.build.os === "windows" ? `${dom}/tsx-web/processes` : `${dom}/.local/state/tsx-web/processes`;
}
