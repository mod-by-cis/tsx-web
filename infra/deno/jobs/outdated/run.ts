/**
 * @project-metadata
 * @path ./infra/deno/jobs/outdated/run.ts
 * @module infra/deno/jobs/outdated/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Polecenie outdated: porównuje wersje bibliotek projektu z najnowszymi.
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { Lang } from "../../config/config-reg.ts";
import { denoJson, projectDenoJson } from "../init/run.ts";
import { cliArgs, printDryRun } from "../shared.ts";

type Package = readonly [ name: string, current: string, info: string ];

function findPackage( address: string ): Package | null {
	const [ , esmName, esmVersion ] = address.match( /^https:\/\/esm\.sh\/((?:@[^/@]+\/)?[^/@]+)@([^/?&]+)/ ) ?? [];
	if ( esmName !== undefined && esmVersion !== undefined ) {
		return [ esmName, esmVersion, `https://esm.sh/${esmName}/package.json` ];
	}
	const [ , jsrName, jsrVersion ] = address.match( /^jsr:\/?(@[^/]+\/[^/@]+)@([^/]+)/ ) ?? [];
	if ( jsrName !== undefined && jsrVersion !== undefined ) {
		return [ jsrName, jsrVersion, `https://jsr.io/${jsrName}/meta.json` ];
	}
	return null;
}

async function fetchLatest( info: string ): Promise<string | null> {
	try {
		const response = await fetch( info );
		if ( !response.ok ) {
			await response.body?.cancel();
			return null;
		}
		const { version, latest }: { version?: string; latest?: string } = await response.json();
		return version ?? latest ?? null;
	} catch {
		return null;
	}
}

const isNewer = ( latest: string, current: string ): boolean =>
	latest.localeCompare( current.replace( /^[\^~]/, "" ), "en", { numeric: true } )
		> 0;

export const runOutdatedJob: CommandHandler = async ( prepared ) => {
	const t = ( en: string, pl: string ): string => prepared.lang === Lang.Pl ? pl : en;
	const folder = cliArgs( prepared )[0] ?? Deno.cwd();
	if ( prepared.dryRun ) {
		printDryRun( "outdated", prepared, { folder } );
		return;
	}
	const project = await projectDenoJson( folder );
	const imports = project === null ? denoJson( null, false ).imports : ( project[1].imports ?? {} );
	const packages = new Map(
		Object.values( imports ).flatMap( ( address ) => {
			const found = findPackage( address );
			return found === null ? [] : [ [ `${found[0]}@${found[1]}`, found ] as const ];
		} ),
	);
	const results = await Promise.all(
		[ ...packages.values() ].map(
			async ( [ name, current, info ] ) => [ name, current, await fetchLatest( info ) ] as const,
		),
	);
	const newer = results.filter(
		( [ , current, latest ] ) => latest !== null && isNewer( latest, current ),
	);

	console.log(
		project === null
			? t(
				"No deno.json / deno.jsonc here. Versions that init writes to new projects:",
				"Nie ma tu deno.json ani deno.jsonc. Wersje, które init wpisuje do nowych projektów:",
			)
			: t( `Libraries in ${project[0]}:`, `Biblioteki w ${project[0]}:` ),
	);
	const width = Math.max( 0, ...results.map( ( [ name ] ) => name.length ) );
	for ( const [ name, current, latest ] of results ) {
		const state = latest === null ? t( "? not checked", "? nie sprawdzono" ) : isNewer( latest, current ) ? `→ ${latest}` : t( "= up to date", "= aktualna" );
		console.log( `    ${name.padEnd( width )}  ${current.padEnd( 10 )}  ${state}` );
	}
	if ( newer.length === 0 || project === null ) return;
	console.log(
		`\n${
			t(
				`Change the version in ${project[0]} everywhere the package appears, e.g. "preact" and "preact/".`,
				`Zmień wersję w ${project[0]} wszędzie, gdzie jest ta paczka, np. "preact" i "preact/".`,
			)
		}`,
	);
};
