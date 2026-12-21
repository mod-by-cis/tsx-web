/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/servers/register.ts
 * @module cli/deno-new/cli/jobs/servers/register
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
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

/** Opis jednego serwera. `testing`: port dobrany sam (`deno task dev`); inaczej adres stały. */
export interface ServerEntry {
	readonly pid: number;
	readonly port: number;
	readonly testing: boolean;
	readonly project: string;
}

/** Blokada tego procesu; zmienna trzyma plik otwarty, dopóki serwer działa. */
let lock: Deno.FsFile | undefined;

/** Wpisuje ten proces do spisu. Bez folderu użytkownika (np. w kontenerze) spisu nie ma. */
export function registerServer( server: ServerEntry ): void {
	const folder = registerFolder();
	if ( folder === null ) return;
	Deno.mkdirSync( folder, { recursive: true } );
	lock = Deno.openSync( `${folder}/${server.pid}.lock`, {
		create: true,
		write: true,
	} );
	lock.lockSync( true );
	Deno.writeTextFileSync(
		`${folder}/${server.pid}.json`,
		JSON.stringify( server ),
	);
}

/** Serwery, które teraz działają, według portu. */
export function runningServers(): ServerEntry[] {
	const folder = registerFolder();
	if ( folder === null ) return [];
	const servers: ServerEntry[] = [];
	for ( const name of entryFiles( folder ) ) {
		if ( isAlive( `${folder}/${name}.lock` ) ) servers.push( JSON.parse( Deno.readTextFileSync( `${folder}/${name}.json` ) ) );
		else for ( const ext of [ "json", "lock" ] as const ) Deno.removeSync( `${folder}/${name}.${ext}` );
	}
	return servers.sort( ( a, b ) => a.port - b.port );
}

/** Czy ktoś trzyma blokadę na tym pliku. */
function isAlive( file: string ): boolean {
	using handle = Deno.openSync( file, { create: true, write: true } );
	return !handle.tryLockSync( true );
}

/** Nazwy wpisów (PID) w folderze spisu; folderu może jeszcze nie być. */
function entryFiles( folder: string ): string[] {
	try {
		return [ ...Deno.readDirSync( folder ) ].flatMap( ( { name } ) => name.endsWith( ".json" ) ? [ name.slice( 0, -5 ) ] : [] );
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return [];
		throw error;
	}
}

function registerFolder(): string | null {
	const home = Deno.env.get(
		Deno.build.os === "windows" ? "LOCALAPPDATA" : "HOME",
	);
	if ( home === undefined ) return null;
	return Deno.build.os === "windows" ? `${home}/tsx-web/processes` : `${home}/.local/state/tsx-web/processes`;
}
