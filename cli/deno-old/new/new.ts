/**
 * @project-metadata
 * @path ./cli/deno-old/new/new.ts
 * @module cli/deno-old/new/new
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { formatBilingual } from "../bilingual.ts";
import { projectDenoJson } from "../init/init.ts";
import PAGE from "../../../templates/new/page.tsx.txt" with { type: "text" };
import HYDRATION from "../../../templates/new/hydration.tsx.txt" with { type: "text" };
import ELEMENT from "../../../templates/new/element.tsx.txt" with { type: "text" };
import FRAGMENT from "../../../templates/new/fragment.tsx.txt" with { type: "text" };
import LAYOUT from "../../../templates/new/layout.tsx.txt" with { type: "text" };
import STATE from "../../../templates/new/state.ts.txt" with { type: "text" };

/**
 * Rodzaje nowych plików: [szablon, gdzie leży plik].
 *   "route"     ścieżka to folder trasy w web/routes/ (np. koty/czarne; "." to sama web/routes/)
 *   "component" ścieżka to plik komponentu w projekcie bez końcówki (np. code/Karta); nazwa wielką literą
 */
const KINDS = {
	page: [ PAGE, "route" ],
	hydration: [ HYDRATION, "component" ],
	element: [ ELEMENT, "component" ],
	fragment: [ FRAGMENT, "component" ],
	layout: [ LAYOUT, "route" ],
	state: [ STATE, "route" ],
} as const satisfies Record<
	string,
	readonly [ template: string, place: "route" | "component" ]
>;

export type NewKind = keyof typeof KINDS;

export const isNewKind = ( word: string ): word is NewKind => Object.hasOwn( KINDS, word );

/** "czarne-koty" → "CzarneKoty" */
const pascal = ( word: string ) =>
	word
		.split( /[^\p{L}\p{N}]+/u )
		.filter( Boolean )
		.map( ( w ) => w[0]?.toUpperCase() + w.slice( 1 ) )
		.join( "" );
/** "CzarneKoty" → "czarne-koty" */
const kebab = ( word: string ) => word.replace( /(\p{Ll})(\p{Lu})/gu, "$1-$2" ).toLowerCase();

/** Pliki do utworzenia: [ścieżka w projekcie, treść]. */
function plan(
	kind: NewKind,
	path: string,
	css: boolean,
): readonly (readonly [ path: string, content: string ])[] {
	const [ template, place ] = KINDS[kind];
	const clean = path.replaceAll( "\\", "/" ).replace( /^\/+|\/+$/g, "" );
	const fill = ( name: string, label: string ) =>
		template
			.replaceAll( "{{Name}}", name )
			.replaceAll( "{{label}}", label )
			.replaceAll( "{{kebab}}", kebab( name ) );
	if ( place === "route" ) {
		const folder = clean === "." || clean === "" ? "web/routes" : `web/routes/${clean}`;
		const segments = clean === "." ? [] : clean.split( "/" );
		if ( segments.some( ( s ) => s.startsWith( "_" ) ) ) {
			throw new Error(
				formatBilingual( [
					`A folder starting with "_" is not an address: ${clean}`,
					`Folder zaczynający się od „_” nie jest adresem: ${clean}`,
				] ),
			);
		}
		const last = segments.at( -1 ) ?? "start";
		const name = pascal( last ) || "Start";
		if ( kind === "page" ) {
			return [
				[ `${folder}/index.tsx`, fill( `${name}Page`, last ) ],
				...( css ? [ [ `${folder}/index.css`, "" ] as const ] : [] ),
			];
		}
		if ( kind === "layout" ) {
			return [
				[ `${folder}/_layout.tsx`, fill( `${name}Layout`, last ) ],
				...( css ? [ [ `${folder}/_layout.css`, "" ] as const ] : [] ),
			];
		}
		return [ [ `${folder}/_state.ts`, fill( name, last ) ] ];
	}
	const name = clean.split( "/" ).at( -1 ) ?? "";
	if ( !/^\p{Lu}[\p{L}\p{N}]*$/u.test( name ) ) {
		throw new Error(
			formatBilingual( [
				`A component name starts with a capital letter and has only letters and digits: ${name}`,
				`Nazwa komponentu zaczyna się wielką literą i ma tylko litery i cyfry: ${name}`,
			] ),
		);
	}
	if ( clean.startsWith( "web/assets/" ) ) {
		throw new Error(
			formatBilingual( [
				"Not in web/assets/: the server sends files from there as they are.",
				"Nie w web/assets/: serwer podaje stamtąd pliki bez zmian.",
			] ),
		);
	}
	return [
		[ `${clean}.${kind}.tsx`, fill( name, name ) ],
		...( css ? [ [ `${clean}.${kind}.css`, "" ] as const ] : [] ),
	];
}

/**
 * `new <rodzaj> <ścieżka> [--no-css]` — nowy plik z dobrą końcówką i szkieletem kodu, w bieżącym projekcie.
 * Pusty plik .css powstaje domyślnie: łatwiej go usunąć, niż pomylić jego nazwę. Istniejących plików nie nadpisuje.
 */
export async function createNew(
	kind: NewKind,
	path: string,
	css: boolean,
): Promise<void> {
	/** Błąd użytkownika: sam komunikat, bez śladu stosu. */
	const stop = ( message: string ): never => {
		console.error( message );
		Deno.exit( 1 );
	};
	if ( ( await projectDenoJson( Deno.cwd() ) ) === null ) {
		stop(
			formatBilingual( [
				"No deno.json / deno.jsonc here: run it in the project folder.",
				"Nie ma tu deno.json ani deno.jsonc: uruchom w folderze projektu.",
			] ),
		);
	}
	let files: ReturnType<typeof plan> = [];
	try {
		files = plan( kind, path, css );
	} catch ( error ) {
		stop( ( error as Error ).message );
	}
	for ( const [ file ] of files ) {
		if (
			await Deno.stat( file ).then(
				() => true,
				() => false,
			)
		) {
			stop(
				formatBilingual( [
					`Already exists, nothing was changed: ${file}`,
					`Już istnieje, nic nie zmieniono: ${file}`,
				] ),
			);
		}
	}
	for ( const [ file, content ] of files ) {
		await Deno.mkdir( file.slice( 0, file.lastIndexOf( "/" ) ), { recursive: true } );
		await Deno.writeTextFile( file, content, { createNew: true } );
		console.log( `+ ${file}` );
	}
}
