/**
 * @project-metadata
 * @path ./controls/d2/stick.ts
 * @module controls/d2/stick
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Kółko ruchu 2D: wychylenie w jednym z 24 kierunków, prędkość według siły wychylenia.
 */

/**
 * Kółko ruchu (dżojstik). Wychylasz je w jedną z 24 stron; wygrywa kierunek najbliższy wychyleniu,
 * a dokładnie w połowie między dwoma — losowany. Słabe wychylenie przesuwa wolno, mocne szybko.
 * Po puszczeniu kółko wraca na środek, a kamera zostaje tam, gdzie dojechała.
 *
 * Handlery: `tilt` (ruch wskaźnika nad kółkiem), `release` (puszczenie); `frame` woła pętla rysowania.
 *
 * ```ts
 * const stick = new Stick2D( view, 600 ); // 600 pikseli ekranu na sekundę przy pełnym wychyleniu
 * stick.tilt( dx, dy, promien ); // dx, dy — wskaźnik względem środka kółka (piksele, y w dół)
 * stick.release();
 * // w pętli rysowania:
 * stick.frame( sekundyOdPoprzedniejKlatki );
 * ```
 *
 * @module
 */
import { type Direction2, directionAt } from "./names.ts";
import type { View2D } from "./view.ts";

/** Kółko ruchu 2D. */
export class Stick2D {
	#direction: Direction2 | null = null;
	#strength = 0;

	constructor( readonly view: View2D, readonly pixelsPerSecond: number ) {}

	/** Bieżący kierunek (do narysowania kółka); null — kółko w środku. */
	get direction(): Direction2 | null {
		return this.#direction;
	}

	/** Siła wychylenia od 0 do 1. */
	get strength(): number {
		return this.#strength;
	}

	/** Wychylenie: wskaźnik względem środka kółka w pikselach (dx w prawo, dy w dół) i promień kółka. */
	tilt( dx: number, dy: number, radius: number ): void {
		const distance = Math.hypot( dx, dy );
		if ( distance === 0 || radius <= 0 ) return this.release();
		const angle = Math.atan2( -dy, dx ); // ekran liczy y w dół
		const position = ( ( angle / ( Math.PI / 12 ) ) % 24 + 24 ) % 24;
		const below = Math.floor( position );
		const rest = position - below;
		// bliższy kierunek wygrywa; dokładnie w połowie — losowanie
		const index = rest === 0.5 ? below + ( Math.random() < 0.5 ? 0 : 1 ) : Math.round( position );
		this.#direction = directionAt( index );
		this.#strength = Math.min( 1, distance / radius );
	}

	/** Puszczenie: kółko wraca na środek. */
	release(): void {
		this.#direction = null;
		this.#strength = 0;
	}

	/** Krok kamery za czas od poprzedniej klatki. */
	frame( seconds: number ): void {
		if ( this.#direction === null ) return;
		this.view.step( this.#direction, this.#strength * this.pixelsPerSecond * seconds );
	}
}
