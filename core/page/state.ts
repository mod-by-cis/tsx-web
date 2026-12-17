// @project-metadata
// Path: core/page/state.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Wartość, którą da się zapisać jako JSON. */
export type Json = string | number | boolean | null | readonly Json[] | { readonly [klucz: string]: Json };

/** To, czego potrzeba z sygnału @preact/signals: wartość i powiadamianie o jej zmianie. */
export interface StoredSignal<T extends Json> {
	value: T;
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
export function sessionState<S extends StoredSignal<Json>>( moduleUrl: string, name: string, stan: S ): S {
	if ( !IS_BROWSER ) return stan;
	const klucz = `${new URL( moduleUrl ).pathname}#${name}`;
	const zapisana = sessionStorage.getItem( klucz );
	if ( zapisana !== null ) stan.value = JSON.parse( zapisana );
	stan.subscribe( ( wartosc ) => sessionStorage.setItem( klucz, JSON.stringify( wartosc ) ) );
	return stan;
}
