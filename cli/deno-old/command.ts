/**
 * @project-metadata
 * @path ./cli/deno-old/command.ts
 * @module cli/deno-old/command
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { init } from "./init/init.ts";
import { formatBilingual } from "./bilingual.ts";
import { printLibs } from "./libs.ts";
import { createNew, isNewKind } from "./new/new.ts";
import { runRoutes } from "./routes.ts";
import { runDoctor } from "./doctor/doctor.ts";
import { fixTypes } from "./types/fix.ts";
import { printOutdated } from "./outdated.ts";
import { checkRemap } from "./remap/check.ts";
import { fixRemap } from "./remap/fix.ts";
import { printServers, stopServers } from "./servers/commands.ts";

/** Polecenia z wiersza: `deno run -A jsr:@cis/tsx-web` i dalej `init [name-projektu]`, `outdated [folder]`, `libs [słowo]`, `new <rodzaj> <ścieżka> [--no-css]`, `routes`, `doctor`, `fix-types`, `check-remap [folder]`, `fix-remap [folder]`, `list` albo `stop <port|all>`. */
export async function runCommand( [
	name,
	...rest
]: readonly string[] ): Promise<void> {
	if ( name === "list" && rest.length === 0 ) return printServers();
	if ( name === "stop" && rest.length <= 1 ) return await stopServers( rest[0] );
	if ( name === "outdated" && rest.length <= 1 ) return await printOutdated( rest[0] );
	if ( name === "init" && rest.length <= 1 ) return await init( rest[0] );
	if ( name === "libs" && rest.length <= 1 ) return printLibs( rest[0] );
	if ( name === "new" ) {
		const [ kind = "", path, ...flags ] = rest;
		const unknown = flags.filter( ( flag ) => flag !== "--no-css" );
		if ( isNewKind( kind ) && path !== undefined && unknown.length === 0 ) return await createNew( kind, path, !flags.includes( "--no-css" ) );
	}
	if ( name === "routes" && rest.length === 0 ) return await runRoutes();
	if ( name === "doctor" && rest.length === 0 ) return await runDoctor();
	if ( name === "fix-types" && rest.length === 0 ) return await fixTypes();
	if ( name === "check-remap" && rest.length <= 1 ) return await checkRemap( rest[0] );
	if ( name === "fix-remap" && rest.length <= 1 ) return await fixRemap( rest[0] );
	console.error(
		formatBilingual( [
			"New project in a new folder:",
			"Nowy projekt w nowym folderze:",
		] ),
	);
	console.error(
		`    deno run -A --reload jsr:@cis/tsx-web init project-name\n`,
	);
	console.error(
		formatBilingual( [
			"Add to the project in the current folder:",
			"Dodanie do projektu w bieżącym folderze:",
		] ),
	);
	console.error( `    deno run -A --reload jsr:@cis/tsx-web init\n` );
	console.error(
		formatBilingual( [
			"Libraries with newer versions:",
			"Biblioteki, które mają nowsze wersje:",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web outdated [folder]\n" );
	console.error(
		formatBilingual( [
			"Libraries in the tsx-web set, what to import from them:",
			"Biblioteki z zestawu tsx-web, co z nich zaimportować:",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web libs [word]\n" );
	console.error(
		formatBilingual( [
			"New file with the right ending (in the project folder):",
			"Nowy plik z dobrą końcówką (w folderze projektu):",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web new page koty/czarne" );
	console.error(
		"    deno run -A jsr:@cis/tsx-web new hydration web/routes/koty/Licznik",
	);
	console.error(
		"    deno run -A jsr:@cis/tsx-web new element|fragment code/Karta",
	);
	console.error( "    deno run -A jsr:@cis/tsx-web new layout|state koty" );
	console.error(
		"    … --no-css  bez pustego pliku .css / without an empty .css file\n",
	);
	console.error(
		formatBilingual( [
			"Page map (in the project folder):",
			"Mapa stron (w folderze projektu):",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web routes\n" );
	console.error(
		formatBilingual( [
			"All checks without starting the server (in the project folder):",
			"Wszystkie sprawdzenia bez uruchamiania serwera (w folderze projektu):",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web doctor\n" );
	console.error(
		formatBilingual( [
			"Refresh types/ from the package (old versions go to __to_delete/types/):",
			"Odświeżenie types/ z paczki (stare wersje idą do __to_delete/types/):",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web fix-types\n" );
	console.error(
		formatBilingual( [
			"Compare deno.json(c) with the tsx-web list / fix it:",
			"Porównanie deno.json(c) ze spisem tsx-web / poprawka:",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web check-remap [folder]" );
	console.error( "    deno run -A jsr:@cis/tsx-web fix-remap [folder]\n" );
	console.error(
		formatBilingual( [
			"List running tsx-web servers:",
			"Lista działających serwerów tsx-web:",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web list\n" );
	console.error(
		formatBilingual( [
			"Stop one server (by port) or all:",
			"Zatrzymanie jednego serwera (według portu) albo wszystkich:",
		] ),
	);
	console.error( "    deno run -A jsr:@cis/tsx-web stop 8000" );
	console.error( "    deno run -A jsr:@cis/tsx-web stop all" );
	Deno.exit( 1 );
}
