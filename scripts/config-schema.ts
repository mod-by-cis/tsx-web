/**
 * @project-metadata
 * @path ./scripts/config-schema.ts
 * @module scripts/config-schema
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Zapisuje albo sprawdza kopię schematu ConfigTSXWEB.toml w paczce (templates/types/ConfigTSXWEB.schema.json).
 */

/**
 * deno run --allow-read --allow-write scripts/config-schema.ts           ← zapisuje kopię z core/config/config-schema.ts
 * deno run --allow-read scripts/config-schema.ts --check                 ← kod 1, gdy kopia jest nieaktualna (strażnik commitów)
 */
import { CONFIG_SCHEMA_FILE, configSchemaText } from "../core/config/config-schema.ts";

const file = new URL( `../templates/types/${CONFIG_SCHEMA_FILE}`, import.meta.url );
const wanted = configSchemaText();

if ( Deno.args.includes( "--check" ) ) {
	const current = await Deno.readTextFile( file ).catch( () => null );
	if ( current?.replaceAll( "\r\n", "\n" ) !== wanted ) {
		console.error( `templates/types/${CONFIG_SCHEMA_FILE}: nieaktualny — deno run --allow-read --allow-write scripts/config-schema.ts` );
		Deno.exit( 1 );
	}
} else {
	await Deno.writeTextFile( file, wanted );
	console.log( `zapisano templates/types/${CONFIG_SCHEMA_FILE}` );
}
