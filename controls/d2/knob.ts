/**
 * @project-metadata
 * @path ./controls/d2/knob.ts
 * @module controls/d2/knob
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Pokrętło obrotu 2D: widok obraca się o tyle, o ile obrócisz pokrętło, z zatrzaskiem co π/12.
 */

/**
 * Pokrętło obrotu `rot_cp`. Widok obraca się o tyle, o ile obrócisz pokrętło, z zatrzaskiem co π/12:
 * pół obrotu pokrętła to pół obrotu widoku. Obrót przeciwnie do wskazówek zegara jest dodatni.
 *
 * Handlery: `grab` (chwycenie), `turn` (ruch wskaźnika), `release` (puszczenie).
 * Wskaźnik podaje się względem środka pokrętła w pikselach (dx w prawo, dy w dół).
 *
 * @module
 */
import type { View2D } from "./view.ts";

const SNAP = Math.PI / 12;

/** Pokrętło obrotu 2D. */
export class Knob2D {
	/** kąt wskaźnika przy poprzednim ruchu; null — pokrętło puszczone */
	#last: number | null = null;
	/** obrót pokrętła od chwycenia (radiany) */
	#turned = 0;
	/** zatrzaski już przekazane do widoku */
	#applied = 0;

	constructor( readonly view: View2D ) {}

	/** Ile zatrzasków obrócono od chwycenia (do narysowania pokrętła). */
	get steps(): number {
		return this.#applied;
	}

	grab( dx: number, dy: number ): void {
		this.#last = Math.atan2( -dy, dx ); // ekran liczy y w dół
		this.#turned = 0;
		this.#applied = 0;
	}

	turn( dx: number, dy: number ): void {
		if ( this.#last === null ) return;
		const angle = Math.atan2( -dy, dx );
		let delta = angle - this.#last;
		if ( delta > Math.PI ) delta -= 2 * Math.PI; // przejście przez ±π
		if ( delta < -Math.PI ) delta += 2 * Math.PI;
		this.#last = angle;
		this.#turned += delta;
		const steps = Math.round( this.#turned / SNAP );
		if ( steps !== this.#applied ) {
			this.view.rotate( steps - this.#applied );
			this.#applied = steps;
		}
	}

	release(): void {
		this.#last = null;
	}
}
