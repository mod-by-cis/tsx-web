/**
 * @project-metadata
 * @path ./elements/hydration/Canvas2D.elements.tsx
 * @module elements/hydration/Canvas2D.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Canvas2D: płótno 2D z rozmiarem rodzica, ostrością ekranu, pętlą klatek i sprzątaniem.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Płótno 2D (`CanvasRenderingContext2D`). Działa w ożywianym komponencie (`*.hydration.tsx`); na serwerze rysuje puste pudełko
 * o rozmiarze rodzica, bez skoku układu.
 *
 * Rysunek tworzy funkcja `create`; dostaje kontekst 2D i płótno, a zwraca widok z trzema metodami.
 *
 * ```tsx
 * import { Canvas2D } from "@cis/tsx-web/elements/hydration/canvas-2d";
 *
 * <Canvas2D create={( ctx, canvas ) => ( {
 * 	render: () => ctx.fillRect( 10, 10, 50, 50 ),
 * 	resize: () => {},
 * 	dispose: () => {},
 * } )}>
 * 	<p>Ta przeglądarka nie obsługuje płótna.</p>
 * </Canvas2D>
 * ```
 *
 * Element sam:
 * - dopasowuje rozmiar płótna do rodzica (`ResizeObserver`) i ostrość do ekranu (`devicePixelRatio`, najwyżej `maxPixelRatio`);
 * - przed każdą klatką czyści płótno i ustawia przekształcenie tak, że `render` rysuje w pikselach CSS;
 * - woła `render( czas )` w każdej klatce, ale tylko gdy płótno jest na ekranie i karta jest widoczna;
 * - woła `dispose()`, gdy element znika;
 * - pokazuje `children`, gdy płótno 2D nie działa.
 *
 * Z widokiem 2D (`@cis/tsx-web/controls/d2/view`) w `render`: `ctx.transform( ...view.transform( szerokość, wysokość ) )`.
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h, preact } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Widok zwracany przez `create`: rysuje klatkę, zmienia rozmiar, sprząta. */
export interface Canvas2DView {
	/** jedna klatka na czystym płótnie, w pikselach CSS; `time` w milisekundach od otwarcia strony */
	render( time: number ): void;
	/** nowy rozmiar płótna w pikselach CSS */
	resize( width: number, height: number ): void;
	/** sprzątanie: nasłuchiwanie zdarzeń, liczniki */
	dispose(): void;
}

/** Właściwości `Canvas2D`. */
export interface Canvas2DProps {
	/** tworzy rysunek na gotowym kontekście; woła się raz, po wejściu elementu na stronę */
	create: ( ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement ) => Canvas2DView;
	/** najwyższa gęstość pikseli; domyślnie 2 */
	maxPixelRatio?: number | undefined;
	/** treść zastępcza, gdy płótno 2D nie działa */
	children?: ComponentChildren | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Stan elementu: czy płótno zawiodło. */
interface ViewState {
	failed: boolean;
}

/** Klasa komponentu Preact w kształcie, którego używa Canvas2D. */
interface ComponentBase<P> {
	props: P;
	state: ViewState;
	setState( state: ViewState ): void;
}

/** Komponent z cyklem życia; powstaje przy pierwszym użyciu, czyli już po podaniu Preact (core/preact/bridge.ts). */
let viewClass: unknown;

function canvasView(): unknown {
	if ( viewClass !== undefined ) return viewClass;
	const Base = preact().Component as new ( props: Canvas2DProps ) => ComponentBase<Canvas2DProps>;

	class Canvas2DComponent extends Base {
		#canvas: HTMLCanvasElement | null = null;
		#ctx: CanvasRenderingContext2D | null = null;
		#view: Canvas2DView | undefined;
		#frame = 0;
		#onScreen = true;
		#ratio = 1;
		#size: readonly [ width: number, height: number ] = [ 1, 1 ];
		#resize: ResizeObserver | undefined;
		#visible: IntersectionObserver | undefined;

		constructor( props: Canvas2DProps ) {
			super( props );
			this.state = { failed: false };
		}

		componentDidMount(): void {
			const canvas = this.#canvas;
			const box = canvas?.parentElement;
			if ( !canvas || !box ) return;
			try {
				this.#ctx = canvas.getContext( "2d" );
				if ( this.#ctx === null ) throw new Error( "brak kontekstu 2d" );
				this.#view = this.props.create( this.#ctx, canvas );
			} catch ( error ) {
				console.error( "Canvas2D:", error );
				this.setState( { failed: true } );
				return;
			}
			this.#resize = new ResizeObserver( () => this.#fit( canvas, box ) );
			this.#resize.observe( box );
			this.#visible = new IntersectionObserver( ( [ entry ] ) => {
				this.#onScreen = entry?.isIntersecting ?? true;
			} );
			this.#visible.observe( box );
			this.#fit( canvas, box );
			this.#frame = requestAnimationFrame( this.#tick );
		}

		componentWillUnmount(): void {
			cancelAnimationFrame( this.#frame );
			this.#resize?.disconnect();
			this.#visible?.disconnect();
			this.#view?.dispose();
		}

		/** Rozmiar płótna = rozmiar rodzica; piksele płótna według gęstości ekranu. */
		#fit( canvas: HTMLCanvasElement, box: HTMLElement ): void {
			const width = Math.max( 1, box.clientWidth );
			const height = Math.max( 1, box.clientHeight );
			this.#ratio = Math.min( globalThis.devicePixelRatio || 1, this.props.maxPixelRatio ?? 2 );
			this.#size = [ width, height ];
			canvas.width = Math.round( width * this.#ratio );
			canvas.height = Math.round( height * this.#ratio );
			this.#view?.resize( width, height );
		}

		#tick = ( time: number ): void => {
			this.#frame = requestAnimationFrame( this.#tick );
			const ctx = this.#ctx;
			if ( !ctx || !this.#onScreen || document.visibilityState !== "visible" ) return;
			const [ width, height ] = this.#size;
			ctx.setTransform( this.#ratio, 0, 0, this.#ratio, 0, 0 );
			ctx.clearRect( 0, 0, width, height );
			ctx.save();
			this.#view?.render( time );
			ctx.restore();
		};

		render(): VNode {
			const { children, class: className } = this.props;
			return (
				<div class={cx( "el-canvas-2d", className )}>
					<canvas
						class="el-canvas-2d-canvas"
						ref={( el: HTMLCanvasElement | null ) => {
							this.#canvas = el;
						}}
						hidden={this.state.failed}
					/>
					{this.state.failed && <div class="el-canvas-2d-fallback">{children}</div>}
				</div>
			);
		}
	}

	viewClass = Canvas2DComponent;
	return viewClass;
}

/** Płótno 2D. */
export function Canvas2D( props: Canvas2DProps ): VNode {
	return h( canvasView(), props );
}
