/**
 * @project-metadata
 * @path ./cli/deno-new/jobs/remap/fix.ts
 * @module cli/deno-new/jobs/remap/fix
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import { compareLibraries } from "../../../../core/config/library-versions.ts";
import { browserImports } from "../../../../mapping/import-lines.ts";
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

async function addBrowserImports( path: string ): Promise<readonly string[]> {
	let raw: string;
	try {
		raw = await Deno.readTextFile( path );
	} catch ( error ) {
		if ( error instanceof Deno.errors.NotFound ) return [];
		throw error;
	}
	const line = raw.match( /^browser-imports\s*=\s*\[([^\]]*)\]/m );
	if ( line === null ) return [];
	const present = [ ...( line[1] ?? "" ).matchAll( /"([^"]*)"/g ) ].map(
		( [ , name = "" ] ) => name,
	);
	const added = browserImports().filter( ( name ) => !present.includes( name ) );
	if ( added.length === 0 ) return [];
	const list = [ ...present, ...added ]
		.map( ( name ) => JSON.stringify( name ) )
		.join( ", " );
	await Deno.writeTextFile(
		path,
		raw.replace( line[0], `browser-imports = [ ${list} ]` ),
	);
	return added;
}

export const runFixRemapJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "fix-remap", prepared, { folder } );
		return;
	}
	const project = await projectDenoJson( folder );
	if ( project === null ) {
		console.error(
			t(
				`No deno.json / deno.jsonc in ${folder}`,
				`Nie ma deno.json ani deno.jsonc w ${folder}`,
			),
		);
		Deno.exit( 1 );
	}
	const [ file, content ] = project;
	const [ missing, different ] = compareLibraries( content.imports ?? {} );
	const changes = [ ...different, ...missing ];
	if ( changes.length > 0 ) {
		if ( file === "deno.jsonc" ) {
			console.error(
				t(
					"deno.jsonc is not changed (it would lose comments). Use: check-remap",
					"deno.jsonc nie jest zmieniany (zgubiłby komentarze). Użyj: check-remap",
				),
			);
			Deno.exit( 1 );
		}
		const path = `${folder}/${file}`;
		const raw = await Deno.readTextFile( path );
		const eol = raw.includes( "\r\n" ) ? "\r\n" : "\n";
		const imports = {
			...content.imports,
			...Object.fromEntries( changes.map( ( [ name, url ] ) => [ name, url ] ) ),
		};
		await Deno.writeTextFile(
			path,
			JSON.stringify( { ...content, imports }, null, "\t" ).replaceAll(
				"\n",
				eol,
			) + eol,
		);
		for ( const [ name ] of different ) console.log( `~ ${file}  ${name}` );
		for ( const [ name ] of missing ) console.log( `+ ${file}  ${name}` );
	}
	const added = await addBrowserImports( `${folder}/ConfigTSXWEB.toml` );
	for ( const name of added ) console.log( `+ ConfigTSXWEB.toml  browser-imports  ${name}` );
	if ( changes.length === 0 && added.length === 0 ) {
		console.log(
			t(
				`${file}: already matches the tsx-web list.`,
				`${file}: już zgodny ze spisem tsx-web.`,
			),
		);
	}
};
