// @project-metadata
// Path: core/engine/loader-select.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Loader zamienia TS/TSX na JS dla przeglądarki. Wybiera go klucz `loader` w ConfigTSXWEB.toml:
 *
 *   "@deno/loader with node:fs"  — core/engine/loader-with-node.ts: bez dodatkowych programów, ale sięga do modułów node: wbudowanych w Deno
 *   "loader without node"        — core/engine/loader-without-node.ts: ani jednego modułu node:, działa w Deno i w Ende; wymaga programu tsgo
 *
 * Plik wybranego loadera jest wczytywany dopiero przy starcie, spod adresu składanego w kodzie. Dzięki temu
 * drugi loader (i jego moduły node:) nie trafia nawet do grafu importów projektu.
 */

/** Transpiluje podane moduły (adresy URL) → adres → JS z wklejoną mapą źródeł. Modułu, którego nie ma, nie ma i w wyniku. */
export type Transpiluj = ( moduly: readonly string[] ) => Promise<ReadonlyMap<string, string>>;

/** Przygotowuje loader dla projektu: plik konfiguracji Deno i wyspy, od których zaczyna się graf. */
export type Przygotuj = ( konfiguracja: URL, wyspy: readonly string[] ) => Promise<Transpiluj>;

const PLIKI = {
	"@deno/loader with node:fs": "with-node",
	"loader without node": "without-node",
} as const;

/** Nazwa loadera w ConfigTSXWEB.toml. */
export type NazwaLoadera = keyof typeof PLIKI;

export const NAZWY_LOADEROW = Object.keys( PLIKI ) as readonly NazwaLoadera[];

export const jestLoaderem = ( nazwa: unknown ): nazwa is NazwaLoadera => typeof nazwa === "string" && Object.hasOwn( PLIKI, nazwa );

/** Wczytuje wybrany loader. */
export async function wczytajLoader( nazwa: NazwaLoadera ): Promise<Przygotuj> {
	const { przygotuj }: { przygotuj: Przygotuj } = await import( `./loader-${PLIKI[nazwa]}.ts` );
	return przygotuj;
}
