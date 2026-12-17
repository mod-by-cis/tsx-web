// @project-metadata
// Path: core/preact/bridge.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Preact podany przez projekt — jedyne miejsce, przez które silnik, pipes i widgety go używają.
 *
 * Paczka z JSR nie może sama pobrać Preact z https://esm.sh (blokuje to i publikacja, i Deno przy uruchomieniu).
 * Pobiera go projekt i podaje w pliku startowym. Dzięki temu strona i silnik mają jeden i ten sam egzemplarz,
 * a bez tego nie działałyby hooki ani konteksty.
 *
 * Pliki .tsx paczki zamieniają JSX na `h( … )` z tego pliku (pragmy `@jsxRuntime classic`, `@jsx h`, `@jsxFrag Fragment`).
 */
import type { ComponentChildren, Context, FunctionComponent, VNode } from "./types.ts";

// deno-lint-ignore no-explicit-any
type Dowolna = ( ...argumenty: any[] ) => any;

/** To, czego silnik potrzebuje z modułu "preact" (wystarczy `import * as preact from "preact"`). */
export interface PodanyPreact {
	readonly h: Dowolna;
	readonly createContext: Dowolna;
	readonly hydrate: Dowolna;
}

let podany: PodanyPreact | undefined;

/** Zapamiętuje Preact projektu; woła to `start( … )` na serwerze i `runHydration( … )` w przeglądarce. */
export function podajPreact( preact: PodanyPreact ): void {
	podany = preact;
}

/** Podany Preact; błąd, gdy komponent paczki użyto przed `start( … )`. */
export function preact(): PodanyPreact {
	if ( podany === undefined ) throw new Error( "tsx-web: brak Preact — plik startowy musi go podać: start( import.meta.url, { preact, renderToString } )" );
	return podany;
}

type Atrybuty = Readonly<Record<string, unknown>>;

/** Węzeł JSX z podanego Preact. */
export function h( typ: unknown, props: object | null, ...dzieci: ComponentChildren[] ): VNode {
	return preact().h( typ, props, ...dzieci );
}
// Przestrzeń JSX dla plików .tsx paczki: nazwy znaczników są sprawdzane, ich atrybuty nie.
export declare namespace h {
	namespace JSX {
		type Element = VNode;
		// deno-lint-ignore no-explicit-any
		type ElementType = keyof HTMLElementTagNameMap | FunctionComponent<any>;
		type IntrinsicElements = { [Z in keyof HTMLElementTagNameMap]: Atrybuty };
		interface ElementChildrenAttribute {
			children: unknown;
		}
		interface IntrinsicAttributes {
			key?: string | number;
		}
	}
}

/** Fragment <>…</>: same dzieci, bez własnego znacznika. */
export function Fragment( { children }: { children?: ComponentChildren } ): ComponentChildren {
	return children;
}

/** Kontekst tworzony przy pierwszym użyciu, czyli już po podaniu Preact. */
export function kontekst<T>( domyslna: T ): () => Context<T> {
	let gotowy: Context<T> | undefined;
	return () => gotowy ??= preact().createContext( domyslna ) as Context<T>;
}
