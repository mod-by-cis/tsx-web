/**
 * @project-metadata
 * @path ./elements/hydration/Svg2D.elements.tsx
 * @module elements/hydration/Svg2D.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Svg2D: SVG na całą powierzchnię rodzica, rysunek przekształcany przez widok 2D (przesuwanie, obrót, zoom).
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * SVG z widokiem 2D. Działa w ożywianym komponencie (`*.hydration.tsx`); na serwerze rysuje puste pudełko o rozmiarze rodzica,
 * bo przekształcenie zależy od rozmiaru, który zna dopiero przeglądarka.
 *
 * `children` to rysunek w układzie rysunku (prawoskrętnym: y w górę). Element wkłada go do `<g transform="matrix(…)">`
 * z przekształceniem `view.transform( szerokość, wysokość )` i rysuje od nowa po każdej zmianie widoku (`view.listen`).
 * Pasuje do tego `View2D` z `@cis/tsx-web/controls/d2/view`.
 *
 * Napis w rysunku też jest odbity, bo oś y idzie w górę. Wyprostuje go `transform="scale(1 -1)"` w miejscu napisu.
 * Napisy, które mają stać prosto niezależnie od obrotu, daje `overlay`: dostaje przekształcenie i rysuje w pikselach ekranu.
 *
 * ```tsx
 * import { Svg2D } from "@cis/tsx-web/elements/hydration/svg-2d";
 *
 * <Svg2D view={view} attach={( svg ) => { const p = new Pointer2D( svg, view, off ); return () => p.dispose(); }}>
 * 	<circle r={1} />
 * </Svg2D>
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h, preact } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Przekształcenie rysunek → ekran: [a, b, c, d, e, f] jak w `matrix(…)` SVG i w `setTransform` płótna. */
export type Svg2DMatrix = readonly [ a: number, b: number, c: number, d: number, e: number, f: number ];

/** To, czego Svg2D potrzebuje od widoku (wystarczy `View2D`). */
export interface Svg2DView {
	/** przekształcenie dla ekranu o tym rozmiarze (piksele CSS) */
	transform( width: number, height: number ): Svg2DMatrix;
	/** słuchacz zmian widoku; zwraca funkcję, która go wypisuje */
	listen( listener: () => void ): () => void;
}

/** Właściwości `Svg2D`. */
export interface Svg2DProps {
	/** widok: przekształcenie i zmiany */
	view: Svg2DView;
	/** rysunek w układzie rysunku (y w górę) */
	children?: ComponentChildren | undefined;
	/** warstwa nad rysunkiem, w pikselach ekranu: dostaje przekształcenie i rozmiar */
	overlay?: (( matrix: Svg2DMatrix, width: number, height: number ) => ComponentChildren) | undefined;
	/** podłączenie do gotowego `<svg>` (np. obsługa myszy); zwraca sprzątanie; woła się raz, po wejściu elementu na stronę */
	attach?: (( svg: SVGSVGElement ) => () => void) | undefined;
	/** opis rysunku dla czytników ekranu */
	title?: string | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Stan elementu: rozmiar w pikselach CSS (null przed pierwszym pomiarem) i numer zmiany widoku. */
interface ViewState {
	size: readonly [ width: number, height: number ] | null;
	version: number;
}

/** Klasa komponentu Preact w kształcie, którego używa Svg2D. */
interface ComponentBase<P> {
	props: P;
	state: ViewState;
	setState( state: ViewState ): void;
}

/** Komponent z cyklem życia; powstaje przy pierwszym użyciu, czyli już po podaniu Preact (core/preact/bridge.ts). */
let viewClass: unknown;

function svgView(): unknown {
	if ( viewClass !== undefined ) return viewClass;
	const Base = preact().Component as new ( props: Svg2DProps ) => ComponentBase<Svg2DProps>;

	class Svg2DComponent extends Base {
		#svg: SVGSVGElement | null = null;
		#resize: ResizeObserver | undefined;
		#unlisten: (() => void) | undefined;
		#detach: (() => void) | undefined;

		constructor( props: Svg2DProps ) {
			super( props );
			this.state = { size: null, version: 0 };
		}

		componentDidMount(): void {
			const svg = this.#svg;
			if ( !svg ) return;
			this.#resize = new ResizeObserver( () => this.#fit( svg ) );
			this.#resize.observe( svg );
			this.#fit( svg );
			this.#unlisten = this.props.view.listen( () => this.setState( { size: this.state.size, version: this.state.version + 1 } ) );
			this.#detach = this.props.attach?.( svg );
		}

		componentWillUnmount(): void {
			this.#resize?.disconnect();
			this.#unlisten?.();
			this.#detach?.();
		}

		/** Rozmiar w pikselach CSS. */
		#fit( svg: SVGSVGElement ): void {
			const width = Math.max( 1, svg.clientWidth );
			const height = Math.max( 1, svg.clientHeight );
			const old = this.state.size;
			if ( old && old[0] === width && old[1] === height ) return;
			this.setState( { size: [ width, height ], version: this.state.version } );
		}

		render(): VNode {
			const { view, children, overlay, title, class: className } = this.props;
			const size = this.state.size;
			const matrix = size ? view.transform( size[0], size[1] ) : null;
			return (
				<div class={cx( "el-svg-2d", className )}>
					<svg
						class="el-svg-2d-svg"
						role={title === undefined ? undefined : "img"}
						aria-label={title}
						ref={( el: SVGSVGElement | null ) => {
							this.#svg = el;
						}}
					>
						{size && matrix && <g transform={`matrix(${matrix.join( " " )})`}>{children}</g>}
						{size && matrix && overlay?.( matrix, size[0], size[1] )}
					</svg>
				</div>
			);
		}
	}

	viewClass = Svg2DComponent;
	return viewClass;
}

/** SVG z widokiem 2D. */
export function Svg2D( props: Svg2DProps ): VNode {
	return h( svgView(), props );
}
