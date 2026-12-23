/**
 * @project-metadata
 * @path ./core/preact/bridge.ts
 * @module core/preact/bridge
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Most do Preact: h, Fragment i funkcje Preact używane przez silnik.
 */

/**
 * Preact podany przez projekt — jedyne miejsce, przez które silnik, pipes i elementy go używają.
 *
 * Paczka z JSR nie może sama pobrać Preact z https://esm.sh (blokuje to i publikacja, i Deno przy uruchomieniu).
 * Pobiera go projekt i podaje w pliku startowym. Dzięki temu strona i silnik mają jeden i ten sam egzemplarz,
 * a bez tego nie działałyby hooki ani konteksty.
 *
 * Pliki .tsx paczki zamieniają JSX na `h( … )` z tego pliku (pragmy `@jsxRuntime classic`, `@jsx h`, `@jsxFrag Fragment`).
 */
import type { ComponentChildren, Context, FunctionComponent, VNode } from "./types.ts";

/** Dowolna funkcja: silnik przekazuje ją dalej, nie zagląda w jej typ. */
// deno-lint-ignore no-explicit-any
export type AnyFunction = ( ...args: any[] ) => any;

/** To, czego silnik potrzebuje z modułu "preact" (wystarczy `import * as preact from "preact"`). */
export interface ProvidedPreact {
	/** tworzy węzeł JSX: `h( znacznik, właściwości, …dzieci )` */
	readonly h: AnyFunction;
	/** tworzy kontekst (np. dla kotwic nagłówków) */
	readonly createContext: AnyFunction;
	/** ożywia HTML z serwera w przeglądarce */
	readonly hydrate: AnyFunction;
	/** klasa komponentu — do granicy błędów (core/page/error-boundary.ts) */
	// deno-lint-ignore no-explicit-any
	readonly Component: new ( ...args: any[] ) => any;
	/** ustawienia Preacta; silnik włącza `errorBoundaries`, żeby granice błędów działały też w renderToString */
	readonly options: { errorBoundaries?: boolean };
}

let provided: ProvidedPreact | undefined;

/** Zapamiętuje Preact projektu; woła to `start( … )` na serwerze i `runHydration( … )` w przeglądarce. */
export function providePreact( preact: ProvidedPreact ): void {
	provided = preact;
}

/** Podany Preact; błąd, gdy komponent paczki użyto przed `start( … )`. */
export function preact(): ProvidedPreact {
	if ( provided === undefined ) throw new Error( "tsx-web: brak Preact — plik startowy musi go podać: start( import.meta.url, { preact, renderToString } )" );
	return provided;
}

type Attributes = Readonly<Record<string, unknown>>;

/** Węzeł JSX z podanego Preact. */
export function h( component: unknown, props: object | null, ...children: ComponentChildren[] ): VNode {
	return preact().h( component, props, ...children );
}
// Przestrzeń JSX dla plików .tsx paczki: nazwy znaczników HTML i SVG są sprawdzane, ich atrybuty nie.
export declare namespace h {
	namespace JSX {
		type Element = VNode;
		// deno-lint-ignore no-explicit-any
		type ElementType = keyof HTMLElementTagNameMap | keyof SVGElementTagNameMap | FunctionComponent<any>;
		type IntrinsicElements = { [Z in keyof HTMLElementTagNameMap | keyof SVGElementTagNameMap]: Attributes };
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
export function lazyContext<T>( defaultValue: T ): () => Context<T> {
	let cached: Context<T> | undefined;
	return () => cached ??= preact().createContext( defaultValue ) as Context<T>;
}
