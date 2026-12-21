/**
 * @project-metadata
 * @path ./cli/deno-old/outdated.ts
 * @module cli/deno-old/outdated
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * `outdated [folder]` — które biblioteki z deno.json projektu mają nowszą wersję. Niczego nie zmienia.
 *
 * `deno outdated` zna tylko adresy jsr: i npm:, a Preact, highlight.js i KaTeX bierzemy z https://esm.sh.
 * O najnowszą wersję pytamy miejsce, z którego pochodzi paczka: esm.sh albo JSR.
 *
 * W folderze bez deno.json sprawdza wersje, które `init` wpisuje do nowych projektów.
 */
import { formatBilingual } from "./bilingual.ts";
import { projectDenoJson } from "./init/init.ts";
import { denoJson } from "./init/project-files.ts";

/** Paczka z wersją wpisaną w projekcie i adres opisu jej najnowszej wersji. */
type Package = readonly [ name: string, current: string, info: string ];

/** Adres z `imports` → paczka; null — plik projektu, adres bez wersji albo inne miejsce. */
function findPackage( address: string ): Package | null {
	const [ , esmName, esmVersion ] = address.match( /^https:\/\/esm\.sh\/((?:@[^/@]+\/)?[^/@]+)@([^/?&]+)/ ) ?? [];
	if ( esmName !== undefined && esmVersion !== undefined ) return [ esmName, esmVersion, `https://esm.sh/${esmName}/package.json` ];
	const [ , jsrName, jsrVersion ] = address.match( /^jsr:\/?(@[^/]+\/[^/@]+)@([^/]+)/ ) ?? [];
	if ( jsrName !== undefined && jsrVersion !== undefined ) return [ jsrName, jsrVersion, `https://jsr.io/${jsrName}/meta.json` ];
	return null;
}

/** Najnowsza wersja: `version` z package.json (esm.sh) albo `latest` z meta.json (JSR); null — nie udało się sprawdzić. */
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
		return null; // np. brak internetu
	}
}

/** Czy `latest` jest nowsza niż wersja z projektu; znak zakresu (^, ~) pomijamy. */
const isNewer = ( latest: string, current: string ): boolean =>
	latest.localeCompare( current.replace( /^[\^~]/, "" ), "en", { numeric: true } )
		> 0;

export async function printOutdated(
	folder: string = Deno.cwd(),
): Promise<void> {
	const project = await projectDenoJson( folder );
	const imports = project === null ? denoJson( null, { withoutNode: true, vendor: false } ).imports : ( project[1].imports ?? {} );
	// ta sama paczka bywa wpisana kilka razy, np. "preact" i "preact/"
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
			? formatBilingual( [
				"No deno.json / deno.jsonc here. Versions that init writes to new projects:",
				"Nie ma tu deno.json ani deno.jsonc. Wersje, które init wpisuje do nowych projektów:",
			] )
			: formatBilingual( [
				`Libraries in ${project[0]}:`,
				`Biblioteki w ${project[0]}:`,
			] ),
	);
	const width = Math.max( 0, ...results.map( ( [ name ] ) => name.length ) );
	for ( const [ name, current, latest ] of results ) {
		const state = latest === null ? "? not checked / nie sprawdzono" : isNewer( latest, current ) ? `→ ${latest}` : "= up to date / aktualna";
		console.log( `    ${name.padEnd( width )}  ${current.padEnd( 10 )}  ${state}` );
	}
	if ( newer.length === 0 || project === null ) return;
	console.log(
		`\n${
			formatBilingual( [
				`Change the version in ${project[0]} everywhere the package appears, e.g. "preact" and "preact/".`,
				`Zmień wersję w ${project[0]} wszędzie, gdzie jest ta paczka, np. "preact" i "preact/".`,
			] )
		}`,
	);
}
