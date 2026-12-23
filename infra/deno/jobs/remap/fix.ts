/**
 * @project-metadata
 * @path ./infra/deno/jobs/remap/fix.ts
 * @module infra/deno/jobs/remap/fix
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie fix-remap: dopisuje i poprawia wiersze @cis/tsx-web/remap/ w deno.json(c) projektu, zachowując komentarze.
 */

import { parse } from "@std/jsonc";
import { compareLibraries } from "../../../../core/config/library-versions.ts";
import { browserImports } from "../../../../mapping/import-lines.ts";
import type { ImportLine } from "../../../../mapping/library.ts";
import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

type JsoncToken =
	| {
		readonly kind: "string";
		readonly value: string;
		readonly start: number;
		readonly end: number;
	}
	| {
		readonly kind: "{" | "}" | "[" | "]" | ":" | "," | "atom";
		readonly start: number;
		readonly end: number;
	};

interface PropSpan {
	readonly key: string;
	readonly valStart: number;
	readonly valEnd: number;
	readonly valTokenIdx: number;
}

interface ObjectSpan {
	readonly openBrace: number;
	readonly closeBrace: number;
	readonly props: readonly PropSpan[];
	readonly hasTrailingComma: boolean;
}

function tokenizeJsonc( raw: string ): JsoncToken[] | null {
	const tokens: JsoncToken[] = [];
	let i = raw.startsWith( "\uFEFF" ) ? 1 : 0;
	while ( i < raw.length ) {
		const ch = raw[i];
		if ( ch === " " || ch === "\t" || ch === "\r" || ch === "\n" ) {
			i++;
			continue;
		}
		if ( ch === "/" && raw[i + 1] === "/" ) {
			const nl = raw.indexOf( "\n", i + 2 );
			i = nl === -1 ? raw.length : nl + 1;
			continue;
		}
		if ( ch === "/" && raw[i + 1] === "*" ) {
			const end = raw.indexOf( "*/", i + 2 );
			if ( end === -1 ) return null;
			i = end + 2;
			continue;
		}
		if ( ch === '"' ) {
			let j = i + 1;
			while ( j < raw.length ) {
				const c = raw[j];
				if ( c === "\\" ) {
					j += 2;
					continue;
				}
				if ( c === '"' ) break;
				j++;
			}
			if ( j >= raw.length ) return null;
			const end = j + 1;
			try {
				const value = JSON.parse( raw.slice( i, end ) ) as string;
				tokens.push( { kind: "string", value, start: i, end } );
			} catch {
				return null;
			}
			i = end;
			continue;
		}
		if (
			ch === "{"
			|| ch === "}"
			|| ch === "["
			|| ch === "]"
			|| ch === ":"
			|| ch === ","
		) {
			tokens.push( { kind: ch, start: i, end: i + 1 } );
			i++;
			continue;
		}
		let j = i;
		while ( j < raw.length && !/[ \t\r\n{}[\]:,"/]/.test( raw[j] ?? "" ) ) j++;
		if ( j === i ) return null;
		tokens.push( { kind: "atom", start: i, end: j } );
		i = j;
	}
	return tokens;
}

function patchJsoncImports(
	raw: string,
	different: readonly ImportLine[],
	missing: readonly ImportLine[],
	eol: string,
): string | null {
	const tokens = tokenizeJsonc( raw );
	if ( !tokens || tokens[0]?.kind !== "{" ) return null;

	const skipValue = (
		idx: number,
	): readonly [ start: number, end: number, nextIdx: number ] | null => {
		const tok = tokens[idx];
		if ( !tok ) return null;
		if ( tok.kind === "string" || tok.kind === "atom" ) return [ tok.start, tok.end, idx + 1 ];
		if ( tok.kind === "{" ) {
			const obj = parseObject( idx );
			return obj ? [ tok.start, obj[0].closeBrace + 1, obj[1] ] : null;
		}
		if ( tok.kind === "[" ) {
			let depth = 0;
			for ( let k = idx; k < tokens.length; k++ ) {
				const t = tokens[k];
				if ( !t ) return null;
				if ( t.kind === "[" ) depth++;
				else if ( t.kind === "]" ) {
					depth--;
					if ( depth === 0 ) return [ tok.start, t.end, k + 1 ];
				}
			}
		}
		return null;
	};

	const parseObject = (
		startIdx: number,
	): readonly [ span: ObjectSpan, nextIdx: number ] | null => {
		const openToken = tokens[startIdx];
		if ( openToken?.kind !== "{" ) return null;
		const props: PropSpan[] = [];
		let hasTrailingComma = false;
		let idx = startIdx + 1;
		while ( idx < tokens.length ) {
			const tok = tokens[idx];
			if ( !tok ) return null;
			if ( tok.kind === "}" ) {
				return [
					{
						openBrace: openToken.start,
						closeBrace: tok.start,
						props,
						hasTrailingComma,
					},
					idx + 1,
				];
			}
			if ( tok.kind !== "string" || tokens[idx + 1]?.kind !== ":" ) return null;
			const valTokIdx = idx + 2;
			const valRes = skipValue( valTokIdx );
			if ( !valRes ) return null;
			props.push( {
				key: tok.value,
				valStart: valRes[0],
				valEnd: valRes[1],
				valTokenIdx: valTokIdx,
			} );
			hasTrailingComma = false;
			idx = valRes[2];
			if ( tokens[idx]?.kind === "," ) {
				hasTrailingComma = true;
				idx++;
			}
		}
		return null;
	};

	const rootRes = parseObject( 0 );
	if ( !rootRes ) return null;
	const [ rootSpan ] = rootRes;

	const edits: Array<{
		readonly start: number;
		readonly end: number;
		readonly order: number;
		readonly text: string;
	}> = [];
	const importsProp = rootSpan.props.find( ( p ) => p.key === "imports" );

	if ( importsProp ) {
		const importsRes = parseObject( importsProp.valTokenIdx );
		if ( !importsRes ) return null;
		const [ importsSpan ] = importsRes;

		for ( const [ name, url ] of different ) {
			const targetProp = importsSpan.props.find( ( p ) => p.key === name );
			if ( !targetProp ) return null;
			edits.push( {
				start: targetProp.valStart,
				end: targetProp.valEnd,
				order: 0,
				text: JSON.stringify( url ),
			} );
		}

		if ( missing.length > 0 ) {
			let wsStart = importsSpan.closeBrace;
			while (
				wsStart > importsSpan.openBrace + 1
				&& ( raw[wsStart - 1] === " " || raw[wsStart - 1] === "\t" )
			) {
				wsStart--;
			}
			if ( wsStart > 0 && raw[wsStart - 1] === "\n" ) {
				const closeIndent = raw.slice( wsStart, importsSpan.closeBrace );
				const itemIndent = closeIndent + ( closeIndent.startsWith( " " ) ? "  " : "\t" );
				const lines = missing
					.map(
						( [ name, url ] ) => `${itemIndent}${JSON.stringify( name )}: ${JSON.stringify( url )}`,
					)
					.join( `,${eol}` );
				edits.push( {
					start: wsStart,
					end: wsStart,
					order: 2,
					text: `${lines}${eol}`,
				} );
			} else {
				const lines = missing
					.map(
						( [ name, url ] ) => `\t\t${JSON.stringify( name )}: ${JSON.stringify( url )}`,
					)
					.join( `,${eol}` );
				edits.push( {
					start: wsStart,
					end: importsSpan.closeBrace,
					order: 2,
					text: `${eol}${lines}${eol}\t`,
				} );
			}

			const lastProp = importsSpan.props.at( -1 );
			if ( lastProp !== undefined && !importsSpan.hasTrailingComma ) {
				edits.push( {
					start: lastProp.valEnd,
					end: lastProp.valEnd,
					order: 1,
					text: ",",
				} );
			}
		}
	} else {
		const allChanges = [ ...different, ...missing ];
		if ( allChanges.length === 0 ) return raw;
		let wsStart = rootSpan.closeBrace;
		while (
			wsStart > rootSpan.openBrace + 1
			&& ( raw[wsStart - 1] === " " || raw[wsStart - 1] === "\t" )
		) {
			wsStart--;
		}
		const multiLine = wsStart > 0 && raw[wsStart - 1] === "\n";
		const closeIndent = multiLine ? raw.slice( wsStart, rootSpan.closeBrace ) : "";
		const propIndent = closeIndent + ( closeIndent.startsWith( " " ) ? "  " : "\t" );
		const itemIndent = propIndent + ( propIndent.startsWith( " " ) ? "  " : "\t" );
		const entriesText = allChanges
			.map(
				( [ name, url ] ) => `${itemIndent}${JSON.stringify( name )}: ${JSON.stringify( url )}`,
			)
			.join( `,${eol}` );
		const block = `${propIndent}"imports": {${eol}${entriesText}${eol}${propIndent}}`;
		if ( multiLine ) {
			edits.push( {
				start: wsStart,
				end: wsStart,
				order: 2,
				text: `${block}${eol}`,
			} );
		} else {
			edits.push( {
				start: wsStart,
				end: rootSpan.closeBrace,
				order: 2,
				text: `${eol}${block}${eol}`,
			} );
		}
		const lastRootProp = rootSpan.props.at( -1 );
		if ( lastRootProp !== undefined && !rootSpan.hasTrailingComma ) {
			edits.push( {
				start: lastRootProp.valEnd,
				end: lastRootProp.valEnd,
				order: 1,
				text: ",",
			} );
		}
	}

	edits.sort( ( a, b ) => b.start - a.start || b.order - a.order );
	let out = raw;
	for ( const edit of edits ) {
		out = out.slice( 0, edit.start ) + edit.text + out.slice( edit.end );
	}
	return out;
}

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
		const path = `${folder}/${file}`;
		const raw = await Deno.readTextFile( path );
		const eol = raw.includes( "\r\n" ) ? "\r\n" : "\n";
		const patched = patchJsoncImports( raw, different, missing, eol );
		if ( patched === null ) {
			console.error(
				t(
					`Failed to update "imports" in ${file}.`,
					`Nie udało się zaktualizować sekcji „imports” w ${file}.`,
				),
			);
			Deno.exit( 1 );
		}
		parse( patched );
		await Deno.writeTextFile( path, patched );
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
