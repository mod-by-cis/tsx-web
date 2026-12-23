/**
 * @project-metadata
 * @path ./controls/d2/view.ts
 * @module controls/d2/view
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Widok 2D: środek kamery, obrót rot_cp (ułamek przy π) i zoom mov_cp (skala logarytmiczna).
 */

/**
 * Widok 2D. Stan to środek kamery (punkt rysunku pod środkiem ekranu), obrót `rot_cp` i zoom `mov_cp`.
 * - ruch to krok kamery od miejsca, w którym stoi teraz, w kierunku liczonym względem ekranu;
 * - `rot_cp` to obrót widoku wokół środka kamery, jako ułamek przy π; dodatni — przeciwnie do wskazówek zegara;
 * - `mov_cp` to wykładnik powiększenia k (powiększenie = 2^k): skala logarytmiczna, krok w przód i w tył się znoszą.
 *
 * Rysunek jest w układzie prawoskrętnym (y w górę). Odwrócenie y dla ekranu robi tylko `transform`.
 *
 * ```ts
 * import { View2D } from "@cis/tsx-web/controls/d2/view";
 *
 * const view = new View2D( 40 ); // 40 pikseli na jednostkę rysunku przy mov_cp = 0
 * view.step( [ "xw", 1 ], 15 ); // krok 15 pikseli ekranu w kierunku π/12
 * view.rotate( 1 ); // obrót o π/12
 * view.zoomStep( 1 ); // przycisk „+”
 * ctx.setTransform( ...view.transform( canvas.clientWidth, canvas.clientHeight ) );
 * ```
 *
 * @module
 */
import { Listeners } from "../listeners.ts";
import { type Direction2, directionAngle, MOV_CP_STEP, ROT_CP_STEP } from "./names.ts";
import { addPi, type PiFraction, piRadians } from "./pi-fraction.ts";

/** Punkt rysunku: [x, y], y w górę. */
export type Tuple2 = readonly [ x: number, y: number ];

/** Stan widoku 2D. */
export interface Reading2 {
	/** punkt rysunku pod środkiem ekranu */
	readonly center: Tuple2;
	/** obrót widoku, ułamek przy π */
	readonly rot_cp: PiFraction;
	/** wykładnik powiększenia: powiększenie = 2^mov_cp */
	readonly mov_cp: number;
}

/** Przekształcenie rysunek → ekran dla `ctx.setTransform( a, b, c, d, e, f )` i SVG `matrix(a b c d e f)`. */
export type Transform2 = readonly [ a: number, b: number, c: number, d: number, e: number, f: number ];

const START: Reading2 = { center: [ 0, 0 ], rot_cp: [ 0, 1 ], mov_cp: 0 };

/** Kamera 2D. */
export class View2D {
	#state: Reading2;
	readonly #listeners = new Listeners<Reading2>();

	/**
	 * @param pixelsPerUnit ile pikseli ekranu ma jednostka rysunku przy `mov_cp` = 0
	 * @param start widok początkowy (do niego wraca `reset`)
	 */
	constructor( readonly pixelsPerUnit: number, readonly start: Reading2 = START ) {
		this.#state = start;
	}

	read(): Reading2 {
		return this.#state;
	}

	/** Widok początkowy. */
	reset(): void {
		this.#set( this.start );
	}

	/** Ile pikseli ekranu ma teraz jednostka rysunku. */
	scale(): number {
		return this.pixelsPerUnit * 2 ** this.#state.mov_cp;
	}

	/** Krok kamery o tyle pikseli ekranu w jednym z 24 kierunków (względem ekranu). */
	step( direction: Direction2, pixels: number ): void {
		const angle = piRadians( directionAngle( direction ) );
		this.#moveScreen( Math.cos( angle ) * pixels, Math.sin( angle ) * pixels );
	}

	/** Przesuwa rysunek za palcem albo myszą o tyle pikseli ekranu (dx w prawo, dy w dół). */
	drag( dx: number, dy: number ): void {
		this.#moveScreen( -dx, dy ); // rysunek idzie za palcem, więc kamera w przeciwną stronę; ekran liczy y w dół
	}

	/** Obraca widok o tyle zatrzasków π/12 (dodatnie — przeciwnie do wskazówek zegara). */
	rotate( steps: number ): void {
		const [ num, den ] = ROT_CP_STEP;
		this.#set( { ...this.#state, rot_cp: addPi( this.#state.rot_cp, [ num * Math.trunc( steps ), den ] ) } );
	}

	/** Ustawia obrót (np. z pola z ułamkiem). */
	setRotation( rot_cp: PiFraction ): void {
		this.#set( { ...this.#state, rot_cp: addPi( rot_cp, [ 0, 1 ] ) } );
	}

	/** Przyciski „+” (1) i „−” (-1). */
	zoomStep( steps: number ): void {
		this.zoomBy( steps * MOV_CP_STEP );
	}

	/** Zmienia wykładnik powiększenia o tyle (uszczypnięcie, rolka). */
	zoomBy( k: number ): void {
		this.#set( { ...this.#state, mov_cp: this.#state.mov_cp + k } );
	}

	/** Przekształcenie rysunek → ekran o tym rozmiarze (piksele CSS). */
	transform( width: number, height: number ): Transform2 {
		const { center: [ cx, cy ], rot_cp } = this.#state;
		const s = this.scale();
		const t = piRadians( rot_cp );
		// ekran: X = w/2 + s·(cos·dx − sin·dy), Y = h/2 − s·(sin·dx + cos·dy)
		const a = s * Math.cos( t );
		const b = -s * Math.sin( t );
		const c = -s * Math.sin( t );
		const d = -s * Math.cos( t );
		return [ a, b, c, d, width / 2 - a * cx - c * cy, height / 2 - b * cx - d * cy ];
	}

	/** Słuchacz zmian; zwraca funkcję, która go wypisuje. */
	listen( listener: ( reading: Reading2 ) => void ): () => void {
		return this.#listeners.add( listener );
	}

	/** Ruch kamery o (dx, dy) pikseli ekranu w układzie prawoskrętnym ekranu (y w górę). */
	#moveScreen( dx: number, dy: number ): void {
		const s = this.scale();
		const t = piRadians( this.#state.rot_cp );
		// widok jest obrócony o t, więc kierunek ekranu w rysunku to obrót o −t
		const wx = ( Math.cos( t ) * dx + Math.sin( t ) * dy ) / s;
		const wy = ( -Math.sin( t ) * dx + Math.cos( t ) * dy ) / s;
		const [ cx, cy ] = this.#state.center;
		this.#set( { ...this.#state, center: [ cx + wx, cy + wy ] } );
	}

	#set( state: Reading2 ): void {
		this.#state = state;
		this.#listeners.emit( state );
	}
}
