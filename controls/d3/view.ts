/**
 * @project-metadata
 * @path ./controls/d3/view.ts
 * @module controls/d3/view
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Widok 3D: kamera krążąca wokół środka sceny, nastawy rot, mov i pov na osiach axver, axhor, axper.
 */

/**
 * Widok 3D liczony na three (projekt podaje swój moduł). Kamera krąży wokół środka sceny.
 * Handlery pod suwaki: `read()` daje wartości nastaw, `set( klucz, wartość )` je ustawia, `listen` zgłasza zmiany.
 *
 * ```ts
 * import * as THREE from "three";
 * import { View3D } from "@cis/tsx-web/controls/d3/view";
 *
 * const view = new View3D( THREE, camera, { position: [ 4.2, 3.3, 5.2 ], pov_axper: 42 } );
 * view.set( "rot_axver", 30 ); // suwak obrotu wokół osi pionowej ekranu
 * view.set( "mov_axper", 2 ); // dwa razy bliżej
 * ```
 *
 * @module
 */
import { Listeners } from "../listeners.ts";
import { type Axis3, type Control3Key, LIMITS3, type Reading3 } from "./names.ts";
import type { CameraLike, ThreeLike, Vec3Like } from "./three-like.ts";

export type { CameraLike, QuatLike, ThreeLike, Vec3Like } from "./three-like.ts";

/** Punkt albo kierunek: [x, y, z]. */
export type Tuple3 = readonly [ x: number, y: number, z: number ];

/** Widok początkowy: położenie kamery względem środka sceny i kąt widzenia. */
export interface Start3 {
	readonly position: Tuple3;
	readonly pov_axper: number;
}

const clamp = ( value: number, [ min, max ]: readonly [ number, number ] ): number => Math.min( Math.max( value, min ), max );
const halfTan = ( fov: number ): number => Math.tan( fov * Math.PI / 360 );
const wrap = ( degrees: number ): number => degrees > 180 ? degrees - 360 : degrees < -180 ? degrees + 360 : degrees;

/** Położenie środka sceny widziane z kamery: wzdłuż axhor, axver i axper. */
type Offset = Record<Axis3, number>;

/** Kamera krążąca wokół środka sceny. */
export class View3D {
	/** suma obrotów w stopniach wokół osi ekranu, od ostatniego resetu */
	readonly #turns: Record<Axis3, number> = { axver: 0, axhor: 0, axper: 0 };
	readonly #listeners = new Listeners<Reading3>();
	readonly #startSize: number;
	#center: Vec3Like;

	constructor( readonly three: ThreeLike, readonly camera: CameraLike, readonly start: Start3 ) {
		this.#center = new three.Vector3();
		this.#startSize = Math.hypot( ...start.position ) * halfTan( start.pov_axper );
		this.reset();
	}

	/** Środek sceny, wokół którego krąży kamera. */
	set center( [ x, y, z ]: Tuple3 ) {
		this.#center = new this.three.Vector3( x, y, z );
	}

	/** Widok początkowy. */
	reset(): void {
		const { camera, start } = this;
		camera.up.set( 0, 1, 0 );
		camera.position.set( ...start.position ).add( this.#center );
		camera.lookAt( this.#center );
		camera.fov = start.pov_axper;
		this.#turns.axver = this.#turns.axhor = this.#turns.axper = 0;
		this.#changed();
	}

	/** Wartości wszystkich nastaw. */
	read(): Reading3 {
		const { axhor, axver, axper } = this.#offset();
		return {
			rot_axver: this.#turns.axver,
			rot_axhor: this.#turns.axhor,
			rot_axper: this.#turns.axper,
			mov_axver: axver,
			mov_axhor: axhor,
			mov_axper: this.#startSize / ( axper * halfTan( this.camera.fov ) ),
			pov_axper: this.camera.fov,
		};
	}

	/** Ustawia jedną nastawę (suwak). Obroty liczą się od tego, co widać teraz. */
	set( key: Control3Key, value: number ): void {
		switch ( key ) {
			case "rot_axver":
				return this.rotate( "axver", value - this.#turns.axver );
			case "rot_axhor":
				return this.rotate( "axhor", value - this.#turns.axhor );
			case "rot_axper":
				return this.rotate( "axper", value - this.#turns.axper );
			case "mov_axver":
				return this.#setOffset( { axver: value } );
			case "mov_axhor":
				return this.#setOffset( { axhor: value } );
			case "mov_axper":
				return this.#setOffset( { axper: this.#startSize / ( clamp( value, LIMITS3.mov_axper ) * halfTan( this.camera.fov ) ) } );
			case "pov_axper": {
				// wielkość sceny na ekranie zostaje ta sama
				const { mov_axper } = this.read();
				this.camera.fov = clamp( value, LIMITS3.pov_axper );
				return this.set( "mov_axper", mov_axper );
			}
		}
	}

	/** Obraca scenę na ekranie wokół osi o tyle stopni, prawoskrętnie. Scena stoi, więc kamera okrąża ją w przeciwną stronę. */
	rotate( axis: Axis3, degrees: number ): void {
		const turn = new this.three.Quaternion().setFromAxisAngle( this.#axes()[axis], -degrees * Math.PI / 180 );
		this.camera.position.sub( this.#center ).applyQuaternion( turn ).add( this.#center );
		this.camera.quaternion.premultiply( turn ).normalize();
		this.#turns[axis] = wrap( this.#turns[axis] + degrees );
		this.#changed();
	}

	/** Przesuwa widok o tyle jednostek sceny wzdłuż axhor i axver. */
	move( axhor: number, axver: number ): void {
		const now = this.#offset();
		this.#setOffset( { axhor: now.axhor + axhor, axver: now.axver + axver } );
	}

	/** Ile jednostek sceny ma wysokość ekranu na głębokości środka sceny. */
	viewHeight(): number {
		return 2 * this.#offset().axper * halfTan( this.camera.fov );
	}

	/** Słuchacz zmian; zwraca funkcję, która go wypisuje. */
	listen( listener: ( reading: Reading3 ) => void ): () => void {
		return this.#listeners.add( listener );
	}

	/** Osie ekranu w układzie sceny. */
	#axes(): Record<Axis3, Vec3Like> {
		const q = this.camera.quaternion;
		const { Vector3 } = this.three;
		return { axhor: new Vector3( 1, 0, 0 ).applyQuaternion( q ), axver: new Vector3( 0, 1, 0 ).applyQuaternion( q ), axper: new Vector3( 0, 0, -1 ).applyQuaternion( q ) };
	}

	#offset(): Offset {
		const { axhor, axver, axper } = this.#axes();
		const toCenter = this.#center.clone().sub( this.camera.position );
		return { axhor: toCenter.dot( axhor ), axver: toCenter.dot( axver ), axper: Math.max( toCenter.dot( axper ), 0.01 ) };
	}

	#setOffset( change: Partial<Offset> ): void {
		const axes = this.#axes();
		const { axhor, axver, axper } = { ...this.#offset(), ...change };
		this.camera.position.copy( this.#center ).addScaledVector( axes.axhor, -axhor ).addScaledVector( axes.axver, -axver ).addScaledVector( axes.axper, -axper );
		this.#changed();
	}

	/** Po każdej zmianie: zakres rysowania i słuchacze. */
	#changed(): void {
		const { axper } = this.#offset();
		this.camera.near = Math.max( 0.05, axper - 100 );
		this.camera.far = axper + 200;
		this.camera.updateProjectionMatrix();
		this.#listeners.emit( this.read() );
	}
}
