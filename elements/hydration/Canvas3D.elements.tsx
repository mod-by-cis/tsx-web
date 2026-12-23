/**
 * @project-metadata
 * @path ./elements/hydration/Canvas3D.elements.tsx
 * @module elements/hydration/Canvas3D.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Canvas3D: płótno WebGL dla sceny three z rozmiarem, pętlą klatek i sprzątaniem.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Płótno 3D dla sceny three. Działa w ożywianym komponencie (`*.hydration.tsx`); na serwerze rysuje puste pudełko
 * o rozmiarze rodzica, bez skoku układu.
 *
 * Paczka nie importuje three: projekt podaje swój moduł (`three={THREE}`), więc na stronie jest jedna kopia.
 * Scenę tworzy funkcja `create`; dostaje gotowy `WebGLRenderer` i płótno, a zwraca widok z trzema metodami.
 *
 * ```tsx
 * import * as THREE from "three";
 * import { Canvas3D } from "@cis/tsx-web/elements/hydration/canvas-3d";
 *
 * <Canvas3D three={THREE} create={( renderer, canvas ) => new MojaScena( renderer, canvas )}>
 * 	<p>Ta przeglądarka nie obsługuje WebGL.</p>
 * </Canvas3D>
 * ```
 *
 * Element sam:
 * - dopasowuje rozmiar płótna do rodzica (`ResizeObserver`) i ostrość do ekranu (`devicePixelRatio`, najwyżej `maxPixelRatio`);
 * - woła `render( czas )` w każdej klatce, ale tylko gdy płótno jest na ekranie i karta jest widoczna;
 * - woła `dispose()` i zwalnia renderer, gdy element znika;
 * - pokazuje `children`, gdy WebGL nie działa.
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h, preact } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** To, czego Canvas3D potrzebuje od `WebGLRenderer` z three. */
export interface Canvas3DRenderer {
	setPixelRatio( ratio: number ): void;
	setSize( width: number, height: number, updateStyle?: boolean ): void;
	dispose(): void;
}

/** To, czego Canvas3D potrzebuje z modułu three (wystarczy `import * as THREE from "three"`). */
export interface Canvas3DThree<R extends Canvas3DRenderer> {
	readonly WebGLRenderer: new ( parameters: { canvas: HTMLCanvasElement; antialias: boolean } ) => R;
}

/** Widok zwracany przez `create`: rysuje klatkę, zmienia rozmiar, sprząta. */
export interface Canvas3DView {
	/** jedna klatka; `time` w milisekundach od otwarcia strony */
	render( time: number ): void;
	/** nowy rozmiar płótna w pikselach CSS (np. dla `camera.aspect`) */
	resize( width: number, height: number ): void;
	/** sprzątanie: geometrie, materiały, nasłuchiwanie zdarzeń */
	dispose(): void;
}

/** Właściwości `Canvas3D`. */
export interface Canvas3DProps<R extends Canvas3DRenderer> {
	/** moduł three projektu */
	three: Canvas3DThree<R>;
	/** tworzy scenę na gotowym rendererze; woła się raz, po wejściu elementu na stronę */
	create: ( renderer: R, canvas: HTMLCanvasElement ) => Canvas3DView;
	/** najwyższa gęstość pikseli; domyślnie 2 */
	maxPixelRatio?: number | undefined;
	/** treść zastępcza, gdy WebGL nie działa */
	children?: ComponentChildren | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Stan elementu: czy WebGL zawiódł. */
interface ViewState {
	failed: boolean;
}

/** Klasa komponentu Preact w kształcie, którego używa Canvas3D. */
interface ComponentBase<P> {
	props: P;
	state: ViewState;
	setState( state: ViewState ): void;
}

type AnyProps = Canvas3DProps<Canvas3DRenderer>;

/** Komponent z cyklem życia; powstaje przy pierwszym użyciu, czyli już po podaniu Preact (core/preact/bridge.ts). */
let viewClass: unknown;

function canvasView(): unknown {
	if ( viewClass !== undefined ) return viewClass;
	const Base = preact().Component as new ( props: AnyProps ) => ComponentBase<AnyProps>;

	class Canvas3DComponent extends Base {
		#canvas: HTMLCanvasElement | null = null;
		#renderer: Canvas3DRenderer | undefined;
		#view: Canvas3DView | undefined;
		#frame = 0;
		#onScreen = true;
		#resize: ResizeObserver | undefined;
		#visible: IntersectionObserver | undefined;

		constructor( props: AnyProps ) {
			super( props );
			this.state = { failed: false };
		}

		componentDidMount(): void {
			const canvas = this.#canvas;
			const box = canvas?.parentElement;
			if ( !canvas || !box ) return;
			try {
				this.#renderer = new this.props.three.WebGLRenderer( { canvas, antialias: true } );
				this.#view = this.props.create( this.#renderer, canvas );
			} catch ( error ) {
				console.error( "Canvas3D:", error );
				this.#renderer?.dispose();
				this.#renderer = undefined;
				this.setState( { failed: true } );
				return;
			}
			this.#resize = new ResizeObserver( () => this.#fit( box ) );
			this.#resize.observe( box );
			this.#visible = new IntersectionObserver( ( [ entry ] ) => {
				this.#onScreen = entry?.isIntersecting ?? true;
			} );
			this.#visible.observe( box );
			this.#fit( box );
			this.#frame = requestAnimationFrame( this.#tick );
		}

		componentWillUnmount(): void {
			cancelAnimationFrame( this.#frame );
			this.#resize?.disconnect();
			this.#visible?.disconnect();
			this.#view?.dispose();
			this.#renderer?.dispose();
		}

		/** Rozmiar płótna = rozmiar rodzica; ostrość według ekranu. */
		#fit( box: HTMLElement ): void {
			const width = Math.max( 1, box.clientWidth );
			const height = Math.max( 1, box.clientHeight );
			this.#renderer?.setPixelRatio( Math.min( globalThis.devicePixelRatio || 1, this.props.maxPixelRatio ?? 2 ) );
			this.#renderer?.setSize( width, height, false );
			this.#view?.resize( width, height );
		}

		#tick = ( time: number ): void => {
			this.#frame = requestAnimationFrame( this.#tick );
			if ( this.#onScreen && document.visibilityState === "visible" ) this.#view?.render( time );
		};

		render(): VNode {
			const { children, class: className } = this.props;
			return (
				<div class={cx( "el-canvas-3d", className )}>
					<canvas
						class="el-canvas-3d-canvas"
						ref={( el: HTMLCanvasElement | null ) => {
							this.#canvas = el;
						}}
						hidden={this.state.failed}
					/>
					{this.state.failed && <div class="el-canvas-3d-fallback">{children}</div>}
				</div>
			);
		}
	}

	viewClass = Canvas3DComponent;
	return viewClass;
}

/** Płótno 3D dla sceny three. */
export function Canvas3D<R extends Canvas3DRenderer>( props: Canvas3DProps<R> ): VNode {
	return h( canvasView(), props );
}
