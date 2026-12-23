/**
 * @project-metadata
 * @path ./core/page/state.ts
 * @module core/page/state
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Stan gałęzi stron: sessionState, sygnał zapisany w sessionStorage.
 */

/**
 * Stan gałęzi stron: sygnał, którego wartość przetrwa przejście na inną stronę (sessionStorage).
 *
 * Używa się go w pliku `web/routes/…/_state.ts`; obejmuje stronę w tym folderze i strony pod nią.
 *
 * ```tsx
 * import { signal } from "@cis/tsx-web/remap/@preact/signals";
 * import { sessionState } from "@cis/tsx-web/page/state";
 *
 * export const counter = sessionState( import.meta.url, "counter", signal( 0 ) );
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Pliki-projektu | Pliki projektu} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Project-files | Project files} (EN)
 *
 * @module
 */
/** Wartość, którą da się zapisać jako JSON. */
export type Json = string | number | boolean | null | readonly Json[] | { readonly [key: string]: Json };

/** To, czego potrzeba z sygnału @preact/signals: wartość i powiadamianie o jej zmianie. */
export interface StoredSignal<T extends Json> {
	/** bieżąca wartość */
	value: T;
	/** woła `fn` przy każdej zmianie; zwraca funkcję, która to kończy */
	subscribe( fn: ( value: T ) => void ): () => void;
}

const IS_BROWSER = typeof document !== "undefined";

/**
 * Sygnał, którego wartość przetrwa przejście na inną stronę: zapisana w sessionStorage, do zamknięcia karty.
 * Używaj w pliku web/routes/…/_state.ts; obejmuje on stronę w tym folderze i strony pod nią (core/routes/state-scope.ts).
 *
 *   import { signal } from "@preact/signals";
 *   import { sessionState } from "@cis/tsx-web/page/state";
 *   export const licznik = sessionState( import.meta.url, "licznik", signal( 0 ) );
 *
 * Sygnał tworzy projekt, bo @preact/signals pobiera z esm.sh, a paczka z JSR nie może tego zrobić sama.
 * Klucz w sessionStorage to adres pliku i `name`. Na serwerze funkcja zwraca sygnał bez zmian:
 * serwer rysuje wartość początkową, a przeglądarka po ożywieniu pokazuje zapisaną.
 */
export function sessionState<S extends StoredSignal<Json>>( moduleUrl: string, name: string, signal: S ): S {
	if ( !IS_BROWSER ) return signal;
	const key = `${new URL( moduleUrl ).pathname}#${name}`;
	const saved = sessionStorage.getItem( key );
	if ( saved !== null ) signal.value = JSON.parse( saved );
	signal.subscribe( ( value ) => sessionStorage.setItem( key, JSON.stringify( value ) ) );
	return signal;
}
