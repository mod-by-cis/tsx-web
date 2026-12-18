// @project-metadata
// Path: core/page/error-boundary.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

import { h, type ProvidedPreact } from "../preact/bridge.ts";
import type { ComponentChildren, FunctionComponent } from "../preact/types.ts";

/** Granica błędów: dziecko i to, co pokazać, gdy dziecko rzuci błąd. */
export interface ErrorBoundaryProps {
	/** adres pliku komponentu — do komunikatu w konsoli */
	readonly src: string;
	/** HTML narysowany przez serwer: zostaje na stronie, gdy komponent w przeglądarce zawiedzie */
	readonly serverHtml: string;
	readonly children?: ComponentChildren;
}

/**
 * Granica błędów wokół każdego ożywianego komponentu (core/page/partial-hydration-runtime.ts).
 * Błąd jednego komponentu w przeglądarce nie psuje reszty strony: w jego miejscu zostaje HTML z serwera,
 * jak bez JavaScriptu, element dostaje atrybut data-hydration-error, a błąd trafia do konsoli.
 *
 * Preact łapie błędy tylko w komponentach-klasach (getDerivedStateFromError), więc klasa powstaje
 * z `Component` podanego Preacta — paczka nie ma własnego egzemplarza.
 */
export function errorBoundary( preact: ProvidedPreact ): FunctionComponent<ErrorBoundaryProps> {
	class ErrorBoundary extends preact.Component {
		declare props: ErrorBoundaryProps;
		declare state: { error?: unknown };
		static getDerivedStateFromError( error: unknown ): { error: unknown } {
			return { error };
		}
		componentDidCatch( error: unknown ): void {
			console.error( `tsx-web: błąd w ${this.props.src}`, error );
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
	return ErrorBoundary as unknown as FunctionComponent<ErrorBoundaryProps>;
}
