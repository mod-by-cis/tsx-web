/**
 * @project-metadata
 * @path ./core/page/error-boundary.ts
 * @module core/page/error-boundary
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Osłona błędów: hydrationBoundary wokół ożywianych komponentów i ErrorBoundary dla stron.
 */

/**
 * Osłona błędów: `ErrorBoundary` zamyka błąd wybranego miejsca strony, a reszta strony się rysuje.
 *
 * Działa na serwerze i w przeglądarce. W `deno task dev` pokazuje w tym miejscu czerwoną ramkę z komunikatem.
 *
 * ```tsx
 * import { ErrorBoundary } from "@cis/tsx-web/page/error-boundary";
 *
 * <ErrorBoundary name="wykres 3D"><Wykres3D /></ErrorBoundary>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Ożywianie-Hydration#osłona-errorboundary | Ożywianie Hydration#osłona errorboundary} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Hydration#guard-errorboundary | Hydration#guard errorboundary} (EN)
 *
 * @module
 */
import { h, preact, type ProvidedPreact } from "../preact/bridge.ts";
import type { ComponentChildren, FunctionComponent, VNode } from "../preact/types.ts";
import { isDevMode } from "../server/mode.ts";
import { DEV_ATTR, showBrowserError } from "./dev-notices.ts";

/** Granica błędów: dziecko i to, co pokazać, gdy dziecko rzuci błąd. */
export interface HydrationBoundaryProps {
	/** adres pliku komponentu — do komunikatu w konsoli */
	readonly src: string;
	/** HTML narysowany przez serwer: zostaje na stronie, gdy komponent w przeglądarce zawiedzie */
	readonly serverHtml: string;
	/** ożywiany komponent */
	readonly children?: ComponentChildren;
}

/**
 * Granica błędów wokół każdego ożywianego komponentu (core/page/partial-hydration-runtime.ts).
 * Błąd jednego komponentu w przeglądarce nie psuje reszty strony: w jego miejscu zostaje HTML z serwera,
 * jak bez JavaScriptu, element dostaje atrybut data-hydration-error, a błąd trafia do konsoli
 * (w trybie dev także do panelu w rogu strony, core/page/dev-notices.ts).
 *
 * Preact łapie błędy tylko w komponentach-klasach (getDerivedStateFromError), więc klasa powstaje
 * z `Component` podanego Preacta — paczka nie ma własnego egzemplarza.
 */
export function hydrationBoundary( preact: ProvidedPreact ): FunctionComponent<HydrationBoundaryProps> {
	class HydrationBoundary extends preact.Component {
		declare props: HydrationBoundaryProps;
		declare state: { error?: unknown };
		static getDerivedStateFromError( error: unknown ): { error: unknown } {
			return { error };
		}
		componentDidCatch( error: unknown ): void {
			console.error( `tsx-web: błąd w ${this.props.src}`, error );
			showBrowserError( this.props.src, error );
		}
		render(): ComponentChildren {
			if ( this.state.error === undefined ) return this.props.children;
			return h( "div", {
				"data-hydration-error": String( this.state.error ),
				style: "display:contents",
				dangerouslySetInnerHTML: { __html: this.props.serverHtml },
			} );
		}
	}
	return HydrationBoundary as unknown as FunctionComponent<HydrationBoundaryProps>;
}

/** Właściwości ErrorBoundary: nazwa do komunikatu i osłaniane dzieci. */
export interface ErrorBoundaryProps {
	/** nazwa miejsca w komunikacie, np. "wykres 3D" */
	readonly name: string;
	/** osłaniane miejsce strony */
	readonly children?: ComponentChildren;
}

/** Czy to strona w trybie dev: na serwerze z core/server/mode.ts, w przeglądarce z atrybutu <html>. */
const devPage = (): boolean => typeof document === "undefined" ? isDevMode() : document.documentElement.hasAttribute( DEV_ATTR );

/** Klasa granicy z podanego Preacta; powstaje przy pierwszym użyciu, bo Preact przychodzi dopiero ze startu. */
let boundaryClass: FunctionComponent<ErrorBoundaryProps> | undefined;

function boundary(): FunctionComponent<ErrorBoundaryProps> {
	if ( boundaryClass !== undefined ) return boundaryClass;
	class Boundary extends preact().Component {
		declare props: ErrorBoundaryProps;
		declare state: { error?: unknown };
		static getDerivedStateFromError( error: unknown ): { error: unknown } {
			return { error };
		}
		componentDidCatch( error: unknown ): void {
			console.error( `tsx-web: ErrorBoundary „${this.props.name}”:`, error );
		}
		render(): ComponentChildren {
			const { error } = this.state;
			if ( error === undefined ) return this.props.children;
			if ( !devPage() ) return null;
			return h(
				"div",
				{
					"data-error-boundary": this.props.name,
					style: "border:2px solid #c81e1e;background:#fde8e8;color:#5c0a0a;border-radius:.4rem;padding:.5rem 1rem;font:14px/1.4 system-ui,sans-serif",
				},
				h( "strong", null, this.props.name ),
				`: ${error instanceof Error ? error.message : String( error )}`,
			);
		}
	}
	return boundaryClass = Boundary as unknown as FunctionComponent<ErrorBoundaryProps>;
}

/**
 * Osłona wybranego miejsca strony: gdy coś w środku rzuci błąd, wysypuje się tylko to miejsce,
 * a reszta strony się rysuje — na serwerze i w przeglądarce (także wewnątrz ożywianego komponentu).
 *
 *   import { ErrorBoundary } from "@cis/tsx-web/page/error-boundary";
 *   <ErrorBoundary name="wykres 3D"><Wykres3D /></ErrorBoundary>
 *
 * W trybie dev w miejscu dzieci jest czerwona ramka z nazwą i komunikatem; poza nim — puste miejsce.
 * Błąd zawsze trafia do terminala (serwer) albo konsoli (przeglądarka).
 * Na serwerze działa dzięki `options.errorBoundaries = true`, które ustawia silnik (preact-render-to-string 6.8.4).
 */
export function ErrorBoundary( props: ErrorBoundaryProps ): VNode {
	return h( boundary(), props );
}
