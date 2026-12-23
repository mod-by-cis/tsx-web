/**
 * @project-metadata
 * @path ./controls/d2/names.ts
 * @module controls/d2/names
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Nazwy nastaw widoku 2D: 12 osi ruchu (24 kierunki), mov_cp i rot_cp.
 */

/**
 * Widok 2D w układzie prawoskrętnym: x w prawo, y w górę, kąty rosną przeciwnie do wskazówek zegara.
 * Kierunki liczą się zawsze od środka kamery, względem ekranu; układ x/y rysunku nie ma znaczenia.
 *
 * 12 osi ruchu co π/12, każda z dwoma kierunkami: dodatni to kąt w [0, π), ujemny — w [π, 2π).
 * Pierwsza litera nazwy to bliższa oś główna (x, w, y, v), druga — sąsiednia.
 *
 * - `mov_cp` — zoom wokół środka kamery (cp: center point);
 * - `rot_cp` — obrót wokół środka kamery.
 *
 * @module
 */
import { type PiFraction, piFraction } from "./pi-fraction.ts";

/** Oś ruchu 2D. */
export type Axis2 = "xx" | "xw" | "wx" | "ww" | "wy" | "yw" | "yy" | "yv" | "vy" | "vv" | "vx" | "xv";

/** Nastawa widoku 2D. */
export type Control2Key = `mov_${Axis2}` | "mov_cp" | "rot_cp";

/** Kierunek: oś i znak (1 — kąt dodatni z listy, -1 — kąt + π). */
export type Direction2 = readonly [ axis: Axis2, sign: 1 | -1 ];

/** Osie i kąt kierunku dodatniego (ujemny to ten kąt + π). */
export const AXES2: readonly (readonly [ Axis2, PiFraction ])[] = [
	[ "xx", [ 0, 1 ] ], // 0, π
	[ "xw", [ 1, 12 ] ], // π/12, 13π/12
	[ "wx", [ 1, 6 ] ], // π/6, 7π/6
	[ "ww", [ 1, 4 ] ], // π/4, 5π/4
	[ "wy", [ 1, 3 ] ], // π/3, 4π/3
	[ "yw", [ 5, 12 ] ], // 5π/12, 17π/12
	[ "yy", [ 1, 2 ] ], // π/2, 3π/2
	[ "yv", [ 7, 12 ] ], // 7π/12, 19π/12
	[ "vy", [ 2, 3 ] ], // 2π/3, 5π/3
	[ "vv", [ 3, 4 ] ], // 3π/4, 7π/4
	[ "vx", [ 5, 6 ] ], // 5π/6, 11π/6
	[ "xv", [ 11, 12 ] ], // 11π/12, 23π/12
];

/** Kąt kierunku jako ułamek przy π. */
export function directionAngle( [ axis, sign ]: Direction2 ): PiFraction {
	const [ , [ num, den ] ] = AXES2.find( ( [ a ] ) => a === axis ) ?? [ axis, [ 0, 1 ] ];
	return sign > 0 ? piFraction( num, den ) : piFraction( num + den, den );
}

/** Kierunek z numeru 0…23 (co π/12, od 0): 0–11 dodatnie, 12–23 ujemne. */
export function directionAt( index: number ): Direction2 {
	const i = ( ( index % 24 ) + 24 ) % 24;
	const [ axis ] = AXES2[i % 12] ?? [ "xx" ];
	return [ axis, i < 12 ? 1 : -1 ];
}

/** Krok obrotu `rot_cp`: zatrzask co π/12. */
export const ROT_CP_STEP: PiFraction = [ 1, 12 ];

/** Krok przycisków zoomu `mov_cp`: wykładnik powiększenia (2^k) rośnie albo maleje o tyle. */
export const MOV_CP_STEP = 1 / 4;
