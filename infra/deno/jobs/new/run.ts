/**
 * @project-metadata
 * @path ./infra/deno/jobs/new/run.ts
 * @module infra/deno/jobs/new/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie new: tworzy stronę, komponent, element, fragment, ramę albo plik stanu z szablonu.
 */

import PAGE from "../../../../templates/new/page.tsx.txt" with { type: "text" };
import HYDRATION from "../../../../templates/new/hydration.tsx.txt" with { type: "text" };
import ELEMENT from "../../../../templates/new/element.tsx.txt" with { type: "text" };
import FRAGMENT from "../../../../templates/new/fragment.tsx.txt" with { type: "text" };
import LAYOUT from "../../../../templates/new/layout.tsx.txt" with { type: "text" };
import STATE from "../../../../templates/new/state.ts.txt" with { type: "text" };
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang, SubNew, SubNewFlag } from "../../config/config-reg.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, pickedFlags, printDryRun, stringOption } from "../shared.ts";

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

type NewKind = keyof typeof KINDS;

const isNewKind = ( word: string ): word is NewKind => Object.hasOwn( KINDS, word );

const pascal = ( word: string ) =>
	word
		.split( /[^\p{L}\p{N}]+/u )
		.filter( Boolean )
		.map( ( w ) => ( w[0]?.toUpperCase() ?? "" ) + w.slice( 1 ) )
		.join( "" );

const kebab = ( word: string ) => word.replace( /(\p{Ll})(\p{Lu})/gu, "$1-$2" ).toLowerCase();

function planFiles(
	kind: NewKind,
	path: string,
	css: boolean,
	t: ( en: string, pl: string ) => string,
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
				t(
					`A folder starting with "_" is not an address: ${clean}`,
					`Folder zaczynający się od „_” nie jest adresem: ${clean}`,
				),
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
			t(
				`A component name starts with a capital letter and has only letters and digits: ${name}`,
				`Nazwa komponentu zaczyna się wielką literą i ma tylko litery i cyfry: ${name}`,
			),
		);
	}
	if ( clean.startsWith( "web/assets/" ) ) {
		throw new Error(
			t(
				"Not in web/assets/: the server sends files from there as they are.",
				"Nie w web/assets/: serwer podaje stamtąd pliki bez zmian.",
			),
		);
	}
	return [
		[ `${clean}.${kind}.tsx`, fill( name, name ) ],
		...( css ? [ [ `${clean}.${kind}.css`, "" ] as const ] : [] ),
	];
}

export const runNewJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const subcommand = stringOption( prepared, "subcommand" ) ?? SubNew.Page;
	const rawTarget = stringOption( prepared, "target" ) ?? cliArgs( prepared ).join( " " ).trim();
	const withCss = !pickedFlags( prepared ).has( SubNewFlag.NoCss );
	const rawKind = subcommand.split( " " )[0] ?? "";

	if ( !isNewKind( rawKind ) ) {
		console.error( t( `Unknown kind: ${rawKind}`, `Nieznany rodzaj: ${rawKind}` ) );
		Deno.exit( 1 );
	}
	if ( !rawTarget ) {
		console.error(
			t(
				`Missing <path-name> for subcommand "${subcommand}".`,
				`Brak <path-name> dla podkomendy „${subcommand}”.`,
			),
		);
		Deno.exit( 1 );
	}
	if ( prepared.dryRun ) {
		printDryRun( "new", prepared, { subcommand, target: rawTarget, withCss } );
		return;
	}

	const stop = ( message: string ): never => {
		console.error( message );
		Deno.exit( 1 );
	};

	if ( ( await projectDenoJson( Deno.cwd() ) ) === null ) {
		stop(
			t(
				"No deno.json / deno.jsonc here: run it in the project folder.",
				"Nie ma tu deno.json ani deno.jsonc: uruchom w folderze projektu.",
			),
		);
	}
	let files: ReturnType<typeof planFiles>;
	try {
		files = planFiles( rawKind, rawTarget, withCss, t );
	} catch ( error ) {
		return stop( ( error as Error ).message );
	}
	for ( const [ file ] of files ) {
		if (
			await Deno.stat( file ).then(
				() => true,
				() => false,
			)
		) {
			stop(
				t(
					`Already exists, nothing was changed: ${file}`,
					`Już istnieje, nic nie zmieniono: ${file}`,
				),
			);
		}
	}
	for ( const [ file, content ] of files ) {
		const sep = file.lastIndexOf( "/" );
		if ( sep > 0 ) await Deno.mkdir( file.slice( 0, sep ), { recursive: true } );
		await Deno.writeTextFile( file, content, { createNew: true } );
		console.log( `+ ${file}` );
	}
};
