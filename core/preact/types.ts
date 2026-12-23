/**
 * @project-metadata
 * @path ./core/preact/types.ts
 * @module core/preact/types
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Własne typy silnika zgodne strukturalnie z typami Preact 11.
 */

/**
 * Własne typy silnika zgodne strukturalnie z typami Preact 11.
 * JSR nie przyjmuje importów https:// (także `import type`), więc paczka nie może wziąć typów z esm.sh.
 * Zgodność działa w obie strony: komponent projektu pasuje do silnika, a komponent paczki do JSX projektu.
 */

/** Węzeł JSX — wynik `h( … )`. */
export interface VNode {
	/** znacznik albo komponent */
	// deno-lint-ignore no-explicit-any
	type: any;
	/** właściwości, razem z `children` */
	// deno-lint-ignore no-explicit-any
	props: any;
	/** klucz na liście rodzeństwa */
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
	/** nazwa w narzędziach programisty */
	displayName?: string;
}

/** Kontekst Preact: dostawca wartości i jej odbiorca. */
export interface Context<T> {
	/** podaje wartość komponentom w środku */
	Provider: FunctionComponent<{ value: T }>;
	/** odbiera wartość od najbliższego Provider */
	Consumer: FunctionComponent<{ children: ( value: T ) => ComponentChildren }>;
}
