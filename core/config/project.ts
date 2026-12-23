/**
 * @project-metadata
 * @path ./core/config/project.ts
 * @module core/config/project
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Ustawienia silnika z ConfigTSXWEB.toml w katalogu projektu: odczyt, wartości domyślne i sprawdzenie kluczy.
 */

/**
 * ConfigTSXWEB.toml — ustawienia silnika w katalogu projektu. Plik i każdy jego klucz są opcjonalne.
 *
 *   lang = "pl"                               ← <html lang="…">
 *   title = "LEKTURA"                         ← <title> strony, która nie eksportuje własnego `title`
 *   browser-imports = [ "preact", "preact/" ] ← biblioteki z deno.json dostępne w ożywianych komponentach
 *   loader = "@deno/loader with node:fs"      ← albo "loader without node": całkowicie bez Node (infra/deno/syntax/select.ts)
 *   CssDisabledNormalize = false              ← true wyłącza core/page/normalize.css (ujednolicenie przeglądarek)
 *   CssDisabledHardReset = false              ← true wyłącza core/page/reset.css (pełne zerowanie stylów przeglądarki)
 *   GuideBarAxis = "Row"                      ← nawigacja: "Row" — belki u góry, "Col" — kolumna z lewej otwierana przyciskiem
 *   GuideBarColPinned = false                 ← przy "Col": kolumna przypięta na starcie (stoi obok treści); pinezka w kolumnie to zmienia
 *   StickyHeadings = true                     ← nagłówki Section zostają u góry przy przewijaniu (wyłączenie w sekcji: stickyDisabled)
 *
 *   [dev]                                     ← tylko w deno task dev (core/server/mode.ts)
 *   warn-only = [ "guide" ]                   ← sprawdzenia, które zamiast zatrzymać start dają ostrzeżenie
 */
import { parse } from "@std/toml";
import { isLoaderName, LOADER_NAMES, type LoaderName } from "../../infra/deno/syntax/select.ts";
import { hostFs } from "../paths/fs.ts";
import { inProject } from "../paths/project.ts";

export const CONFIG_FILE = "ConfigTSXWEB.toml";

/**
 * Sprawdzenia, które w `dev` można zamienić na ostrzeżenia:
 *   guide        zła pozycja albo numer w `guide`, ta sama pozycja w dwóch stronach — strony nie ma w nawigacji
 *   state-scope  _state.ts spoza gałęzi strony — strona go użyje
 *   libraries    inny adres biblioteki niż w spisie tsx-web
 * Błędów, przy których strony nie da się narysować (np. brak domyślnego eksportu), wyłączyć się nie da.
 */
export const WARN_ONLY = [ "guide", "state-scope", "libraries" ] as const;

export type WarnOnly = (typeof WARN_ONLY)[number];

/** Układ nawigacji (guidebar): "Row" — belki u góry strony, "Col" — kolumna z lewej, otwierana przyciskiem w prawym górnym rogu. */
export const GUIDE_BAR_AXES = [ "Row", "Col" ] as const;

export type GuideBarAxis = (typeof GUIDE_BAR_AXES)[number];

const isGuideBarAxis = ( value: unknown ): value is GuideBarAxis => GUIDE_BAR_AXES.some( ( a ) => a === value );

const isWarnOnly = ( value: unknown ): value is WarnOnly => WARN_ONLY.some( ( w ) => w === value );

export interface Config {
	readonly lang: string;
	readonly title: string;
	readonly "browser-imports": readonly string[];
	readonly loader: LoaderName;
	/** `true` wyłącza core/page/normalize.css (warstwa `reset`). Domyślnie `false`. */
	readonly CssDisabledNormalize: boolean;
	/** `true` wyłącza core/page/reset.css (warstwa `reset`). Domyślnie `false`. */
	readonly CssDisabledHardReset: boolean;
	/** Układ nawigacji: "Row" (belki u góry) albo "Col" (kolumna z lewej). Domyślnie "Row". */
	readonly GuideBarAxis: GuideBarAxis;
	/** Przy "Col": kolumna przypięta na starcie — widoczna stale, obok treści. Pinezka w kolumnie zmienia to w przeglądarce. Domyślnie `false`. */
	readonly GuideBarColPinned: boolean;
	/** `true`: nagłówki `Section` zostają u góry przy przewijaniu, dopóki trwa ich sekcja. Domyślnie `true`. */
	readonly StickyHeadings: boolean;
	/** sekcja [dev]: działa tylko w deno task dev */
	readonly dev: {
		readonly "warn-only": readonly WarnOnly[];
		readonly loader?: LoaderName;
	};
}

/** Wartości domyślne; z nich także schemat dla edytora (core/config/config-schema.ts). */
export const DEFAULT_CONFIG: Config = {
	lang: "pl",
	title: "tsx-web",
	"browser-imports": [ "preact", "preact/" ],
	loader: "loader without node",
	CssDisabledNormalize: false,
	CssDisabledHardReset: false,
	GuideBarAxis: "Row",
	GuideBarColPinned: false,
	StickyHeadings: true,
	dev: { "warn-only": [] },
};

/** Klucz → [czy wartość jest dobra, jaka ma być]. */
const VALIDATORS = {
	lang: [ ( w ) => typeof w === "string", "napisem" ],
	title: [ ( w ) => typeof w === "string", "napisem" ],
	"browser-imports": [
		( w ) => Array.isArray( w ) && w.every( ( x ) => typeof x === "string" ),
		"listą napisów",
	],
	loader: [
		isLoaderName,
		`jednym z: ${LOADER_NAMES.map( ( n ) => `"${n}"` ).join( ", " )}`,
	],
	CssDisabledNormalize: [ ( w ) => typeof w === "boolean", "true albo false" ],
	CssDisabledHardReset: [ ( w ) => typeof w === "boolean", "true albo false" ],
	GuideBarAxis: [ isGuideBarAxis, `jednym z: ${GUIDE_BAR_AXES.map( ( n ) => `"${n}"` ).join( ", " )}` ],
	StickyHeadings: [ ( w ) => typeof w === "boolean", "true albo false" ],
	GuideBarColPinned: [ ( w ) => typeof w === "boolean", "true albo false" ],
	dev: [
		( w ) =>
			typeof w === "object"
			&& w !== null
			&& !Array.isArray( w )
			&& Object.keys( w ).every( ( k ) => k === "warn-only" || k === "loader" )
			&& ( !( "warn-only" in w )
				|| ( Array.isArray( w["warn-only"] ) && w["warn-only"].every( isWarnOnly ) ) )
			&& ( !( "loader" in w ) || isLoaderName( w.loader ) ),
		`sekcją [dev] z kluczami warn-only = [ ${WARN_ONLY.map( ( n ) => `"${n}"` ).join( ", " )} ] oraz opcjonalnym loader = ${LOADER_NAMES.map( ( n ) => `"${n}"` ).join( " | " )}`,
	],
} as const satisfies Readonly<
	Record<
		keyof Config,
		readonly [ isValid: ( value: unknown ) => boolean, expected: string ]
	>
>;

const isConfigKey = ( key: string ): key is keyof Config => Object.hasOwn( DEFAULT_CONFIG, key );

/** Ustawienia projektu. Nieznany klucz (np. literówka) i zły typ wartości zatrzymują start. */
export async function readConfig(): Promise<Config> {
	const text = await hostFs().readTextFile( inProject( CONFIG_FILE ) );
	if ( text === null ) return DEFAULT_CONFIG;
	const entries = parse( text );
	for ( const [ key, value ] of Object.entries( entries ) ) {
		if ( !isConfigKey( key ) ) {
			throw new Error(
				`${CONFIG_FILE}: nieznany klucz „${key}” (dozwolone: ${Object.keys( DEFAULT_CONFIG ).join( ", " )})`,
			);
		}
		const [ isValid, expected ] = VALIDATORS[key];
		if ( !isValid( value ) ) throw new Error( `${CONFIG_FILE}: „${key}” musi być ${expected}` );
	}
	const config = { ...DEFAULT_CONFIG, ...entries } as Config;
	return { ...config, dev: { ...DEFAULT_CONFIG.dev, ...config.dev } };
}
