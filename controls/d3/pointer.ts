/**
 * @project-metadata
 * @path ./controls/d3/pointer.ts
 * @module controls/d3/pointer
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Mysz i dotyk na scenie 3D: obrót, przesunięcie i zbliżanie, z blokadami offRot i offMov.
 */

/**
 * Mysz i dotyk na scenie 3D:
 * - jeden palec albo lewy przycisk — obrót (`rot_axver`, `rot_axhor`), blokuje go `offRot`;
 * - dwa palce albo prawy przycisk — przesunięcie (`mov_axhor`, `mov_axver`), a rozsunięcie dwóch palców — zbliżanie (`mov_axper`);
 * - rolka — zbliżanie (`mov_axper`); te trzy blokuje `offMov`.
 *
 * ```ts
 * const pointer = new Pointer3D( canvas, view, off );
 * // przy sprzątaniu:
 * pointer.dispose();
 * ```
 *
 * @module
 */
import type { PointerOff } from "../pointer-off.ts";
import type { View3D } from "./view.ts";

/** Środek między palcami i odległość dwóch pierwszych palców. */
type Measure = readonly [ x: number, y: number, spread: number ];

/** Obsługa myszy i dotyku na elemencie sceny 3D. */
export class Pointer3D {
	readonly #fingers = new Map<number, readonly [ number, number ]>();
	readonly #abort = new AbortController();
	#moveButton = false;

	constructor( readonly el: HTMLElement | SVGElement, readonly view: View3D, readonly off: PointerOff ) {
		const opts = { signal: this.#abort.signal };
		// el to HTMLElement albo SVGElement: wspólny typ nie zna zdarzeń wskaźnika, więc sprawdzamy rodzaj zdarzenia
		el.style.touchAction = "none";
		el.addEventListener( "pointerdown", ( e ) => e instanceof PointerEvent && this.#down( e ), opts );
		el.addEventListener( "pointermove", ( e ) => e instanceof PointerEvent && this.#move( e ), opts );
		el.addEventListener( "pointerup", ( e ) => e instanceof PointerEvent && this.#fingers.delete( e.pointerId ), opts );
		el.addEventListener( "pointercancel", ( e ) => e instanceof PointerEvent && this.#fingers.delete( e.pointerId ), opts );
		el.addEventListener( "contextmenu", ( e ) => e.preventDefault(), opts );
		el.addEventListener( "wheel", ( e ) => e instanceof WheelEvent && this.#wheel( e ), { ...opts, passive: false } );
	}

	dispose(): void {
		this.#abort.abort();
	}

	#down( e: PointerEvent ): void {
		this.#fingers.set( e.pointerId, [ e.clientX, e.clientY ] );
		this.#moveButton = e.button === 1 || e.button === 2;
		this.el.setPointerCapture( e.pointerId );
	}

	#move( e: PointerEvent ): void {
		if ( !this.#fingers.has( e.pointerId ) ) return;
		const [ x0, y0, spread0 ] = this.#measure();
		this.#fingers.set( e.pointerId, [ e.clientX, e.clientY ] );
		const [ x1, y1, spread1 ] = this.#measure();
		const dx = x1 - x0;
		const dy = y1 - y0;
		const height = this.el.clientHeight || 1;
		const { offMov, offRot } = this.off.read();

		if ( this.#fingers.size === 1 && !this.#moveButton ) {
			if ( offRot ) return;
			this.view.rotate( "axver", dx * 360 / height );
			this.view.rotate( "axhor", dy * 360 / height );
			return;
		}

		if ( offMov ) return;
		const scale = this.view.viewHeight() / height;
		this.view.move( dx * scale, -dy * scale ); // ekran liczy y w dół, scena w górę
		if ( spread0 > 0 && spread1 > 0 ) this.view.set( "mov_axper", this.view.read().mov_axper * spread1 / spread0 );
	}

	#wheel( e: WheelEvent ): void {
		e.preventDefault();
		if ( !this.off.read().offMov ) this.view.set( "mov_axper", this.view.read().mov_axper * Math.exp( -e.deltaY * 0.001 ) );
	}

	#measure(): Measure {
		const points = [ ...this.#fingers.values() ];
		const n = points.length || 1;
		const x = points.reduce( ( sum, [ px ] ) => sum + px, 0 ) / n;
		const y = points.reduce( ( sum, [ , py ] ) => sum + py, 0 ) / n;
		const [ a, b ] = points;
		return [ x, y, a && b ? Math.hypot( a[0] - b[0], a[1] - b[1] ) : 0 ];
	}
}
