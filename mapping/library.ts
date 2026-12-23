/**
 * @project-metadata
 * @path ./mapping/library.ts
 * @module mapping/library
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Wspólny kształt spisu bibliotek w mapping/.
 */

/**
 * Wspólny kształt spisu bibliotek w mapping/.
 *
 * Spis pochodzi z pola `exports` w package.json każdej paczki, w wersji podanej w karcie.
 * Spis to dane, a nie importy: JSR odrzuca kod paczki z importami https://, ale adres zapisany jako tekst przechodzi.
 * Z tego samego spisu korzystają: `init` (wiersze `imports` w deno.json i `browser-imports`), sprawdzanie wersji
 * przy starcie, polecenie wypisujące spis i strona w wiki.
 */

/** Adres modułu z esm.sh. */
export type EsmUrl = `https://esm.sh/${string}`;

/**
 * Wiersz `imports` w deno.json projektu: [nazwa, adres, czy w przeglądarce].
 * Nazwa kończąca się na „/” to przedrostek: obejmuje wszystkie podścieżki, np. "preact/" → "preact/hooks".
 * „czy w przeglądarce” — czy nazwa trafia do `browser-imports`, czyli do mapy ożywianych komponentów.
 */
export type ImportLine = readonly [ name: string, url: EsmUrl, browser: boolean ];

/** Nazwy, które obejmują wiersze `imports`: dokładne i z przedrostkiem. */
type Covered<I extends readonly ImportLine[]> = {
	[K in keyof I]: I[K][0] extends `${infer P}/` ? `${P}/${string}` : I[K][0];
}[number];

/**
 * Kto używa punktu wejścia:
 *   "engine"    silnik tsx-web albo pliki, które tworzy `init` — bez tego strona nie zadziała
 *   "planned"   ustalone do użycia w silniku, jeszcze nie wdrożone
 *   "available" do wzięcia w projekcie; silnik tego nie potrzebuje
 */
export type Use = "engine" | "planned" | "available";

/**
 * Punkt wejścia: [nazwa w imporcie, co daje, kto używa]. Nazwa musi być objęta którymś wierszem `imports`.
 * Nazwa z `<…>` to wzór: za `<…>` wstawia się konkretną nazwę, np. `highlight.js/lib/languages/<język>`.
 */
export type EntryPoint<I extends readonly ImportLine[]> = readonly [ specifier: Covered<I>, description: string, use: Use ];

/** Biblioteka w spisie: [paczki i ich wersje, wiersze `imports`, punkty wejścia]. */
export type Library<I extends readonly ImportLine[]> = readonly [
	packages: readonly (readonly [ name: string, version: string ])[],
	imports: I,
	entries: readonly EntryPoint<I>[],
];

/**
 * Tworzy wpis spisu i sprawdza go przy kompilacji: każdy punkt wejścia musi mieć swój wiersz `imports`.
 * `const` zachowuje dokładne nazwy, więc literówka w nazwie punktu wejścia jest błędem typu.
 */
export const library = <const I extends readonly ImportLine[]>( lib: Library<I> ): Library<I> => lib;
