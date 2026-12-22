/**
 * @project-metadata
 * @path ./infra/deno/syntax/select.ts
 * @module infra/deno/syntax/select
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description
 * Loader zamienia TS/TSX na JS dla przeglądarki. Wybiera go klucz `loader` w ConfigTSXWEB.toml:
 *
 *   "@deno/loader with node:fs"  — infra/deno/sytax/with-node.ts: bez dodatkowych programów, ale sięga do modułów node: wbudowanych w Deno
 *   "loader without node"        — infra/deno/sytax/without-node.ts: ani jednego modułu node:, działa w Deno i w Ende; wymaga programu tsgo
 *
 * Plik wybranego loadera jest wczytywany dopiero przy starcie, spod adresu składanego w kodzie. Dzięki temu
 * drugi loader (i jego moduły node:) nie trafia nawet do grafu importów projektu.
 */

/** Transpiluje podane moduły (adresy URL) → adres → JS z wklejoną mapą źródeł. Modułu, którego nie ma, nie ma i w wyniku. */
export type Transpile = (
	modules: readonly string[],
) => Promise<ReadonlyMap<string, string>>;

/** Przygotowuje loader dla projektu: plik konfiguracji Deno i ożywiane komponenty, od których zaczyna się graf. */
export type Prepare = (
	configFile: URL,
	entries: readonly string[],
) => Promise<Transpile>;

const LOADER_FILES = {
	"@deno/loader with node:fs": "with-node",
	"loader without node": "without-node",
} as const;

/** Nazwa loadera w ConfigTSXWEB.toml. */
export type LoaderName = keyof typeof LOADER_FILES;

export const LOADER_NAMES = Object.keys( LOADER_FILES ) as readonly LoaderName[];

export const isLoaderName = ( name: unknown ): name is LoaderName => typeof name === "string" && Object.hasOwn( LOADER_FILES, name );

/** Wczytuje wybrany loader. */
export async function loadLoader( name: LoaderName ): Promise<Prepare> {
	const { prepare }: { prepare: Prepare } = await import(
		`./${LOADER_FILES[name]}.ts`
	);
	return prepare;
}
