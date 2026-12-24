/**
 * @project-metadata
 * @path ./controls/d2/pointer.ts
 * @module controls/d2/pointer
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Mysz i dotyk na scenie 2D: przesuwanie i zoom (offMov), obrót dwoma palcami (offRot).
 */

/**
 * Mysz i dotyk na scenie 2D:
 * - przeciąganie — rysunek idzie za palcem albo myszą;
 * - rolka i uszczypnięcie dwoma palcami — zoom `mov_cp` wokół środka kamery;
 * - obrót dwoma palcami — `rot_cp`, z zatrzaskiem co π/12.
 *
 * `offMov` blokuje przeciąganie i zoom, `offRot` — obrót. Suwaki, przyciski i kółka działają dalej.
 *
 * @module
 */
import type { PointerOff } from "../pointer-off.ts";
import type { View2D } from "./view.ts";

const SNAP = Math.PI / 12;

/** Środek między palcami, odległość i kąt dwóch pierwszych palców. */
type Measure = readonly [ x: number, y: number, spread: number, angle: number ];

/** Obsługa myszy i dotyku na elemencie sceny 2D. */
export class Pointer2D {
	readonly #fingers = new Map<number, readonly [ number, number ]>();
	readonly #abort = new AbortController();
	/** obrót palców od ich położenia, w którym ostatnio padł zatrzask (radiany) */
	#twist = 0;

	constructor( readonly el: HTMLElement | SVGElement, readonly view: View2D, readonly off: PointerOff ) {
		const opts = { signal: this.#abort.signal };
		// el to HTMLElement albo SVGElement: wspólny typ nie zna zdarzeń wskaźnika, więc sprawdzamy rodzaj zdarzenia
		el.style.touchAction = "none";
		el.addEventListener( "pointerdown", ( e ) => e instanceof PointerEvent && this.#down( e ), opts );
		el.addEventListener( "pointermove", ( e ) => e instanceof PointerEvent && this.#move( e ), opts );
		el.addEventListener( "pointerup", ( e ) => e instanceof PointerEvent && this.#up( e ), opts );
		el.addEventListener( "pointercancel", ( e ) => e instanceof PointerEvent && this.#up( e ), opts );
		el.addEventListener( "wheel", ( e ) => e instanceof WheelEvent && this.#wheel( e ), { ...opts, passive: false } );
	}

	dispose(): void {
		this.#abort.abort();
	}

	#down( e: PointerEvent ): void {
		this.#fingers.set( e.pointerId, [ e.clientX, e.clientY ] );
		this.#twist = 0;
		this.el.setPointerCapture( e.pointerId );
	}

	#up( e: PointerEvent ): void {
		this.#fingers.delete( e.pointerId );
		this.#twist = 0;
	}

	#move( e: PointerEvent ): void {
		if ( !this.#fingers.has( e.pointerId ) ) return;
		const [ x0, y0, spread0, angle0 ] = this.#measure();
		this.#fingers.set( e.pointerId, [ e.clientX, e.clientY ] );
		const [ x1, y1, spread1, angle1 ] = this.#measure();
		const { offMov, offRot } = this.off.read();

		if ( !offMov ) {
			this.view.drag( x1 - x0, y1 - y0 );
			if ( spread0 > 0 && spread1 > 0 ) this.view.zoomBy( Math.log2( spread1 / spread0 ) );
		}
		if ( !offRot && this.#fingers.size > 1 ) {
			let delta = angle1 - angle0;
			if ( delta > Math.PI ) delta -= 2 * Math.PI;
			if ( delta < -Math.PI ) delta += 2 * Math.PI;
			this.#twist += delta;
			const steps = Math.trunc( this.#twist / SNAP );
			if ( steps !== 0 ) {
				this.view.rotate( steps );
				this.#twist -= steps * SNAP;
			}
		}
	}

	#wheel( e: WheelEvent ): void {
		e.preventDefault();
		if ( !this.off.read().offMov ) this.view.zoomBy( -e.deltaY * 0.0015 );
	}

	#measure(): Measure {
		const points = [ ...this.#fingers.values() ];
		const n = points.length || 1;
		const x = points.reduce( ( sum, [ px ] ) => sum + px, 0 ) / n;
		const y = points.reduce( ( sum, [ , py ] ) => sum + py, 0 ) / n;
		const [ a, b ] = points;
		if ( !a || !b ) return [ x, y, 0, 0 ];
		return [ x, y, Math.hypot( a[0] - b[0], a[1] - b[1] ), Math.atan2( -( b[1] - a[1] ), b[0] - a[0] ) ];
	}
}
