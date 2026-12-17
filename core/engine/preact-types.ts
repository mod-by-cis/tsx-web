// @project-metadata
// Path: core/engine/preact-types.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Własne typy silnika zgodne strukturalnie z typami Preact 11.
 * JSR nie przyjmuje importów https:// (także `import type`), więc paczka nie może wziąć typów z esm.sh.
 * Zgodność działa w obie strony: komponent projektu pasuje do silnika, a komponent paczki do JSX projektu.
 */

/** Węzeł JSX — wynik `h( … )`. */
export interface VNode {
	// deno-lint-ignore no-explicit-any
	type: any;
	// deno-lint-ignore no-explicit-any
	props: any;
	// deno-lint-ignore no-explicit-any
	key: any;
}

/** Jedno dziecko w JSX. */
export type ComponentChild = VNode | object | string | number | bigint | boolean | null | undefined;
/** Wszystko, co może stać między znacznikami JSX. */
export type ComponentChildren = ComponentChild[] | ComponentChild;

/** Komponent-funkcja. */
export interface FunctionComponent<P = object> {
	// deno-lint-ignore no-explicit-any
	( props: P & { readonly children?: ComponentChildren; readonly key?: any }, context?: any ): ComponentChildren;
	displayName?: string;
}

/** Kontekst Preact: dostawca wartości i jej odbiorca. */
export interface Context<T> {
	Provider: FunctionComponent<{ value: T }>;
	Consumer: FunctionComponent<{ children: ( wartosc: T ) => ComponentChildren }>;
}
