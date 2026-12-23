/**
 * @project-metadata
 * @path ./controls/d3/three-like.ts
 * @module controls/d3/three-like
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description To, czego kontrole widoku 3D potrzebują z three: wektor, kwaternion i kamera z perspektywą.
 */

/**
 * Paczka nie importuje three. Projekt podaje swój moduł (`import * as THREE from "three"`),
 * a te typy opisują tylko to, czego kontrole 3D używają; three z nimi się zgadza.
 *
 * @module
 */

/** Wektor 3D (THREE.Vector3). */
export interface Vec3Like {
	x: number;
	y: number;
	z: number;
	set( x: number, y: number, z: number ): Vec3Like;
	copy( v: Vec3Like ): Vec3Like;
	clone(): Vec3Like;
	add( v: Vec3Like ): Vec3Like;
	sub( v: Vec3Like ): Vec3Like;
	addScaledVector( v: Vec3Like, s: number ): Vec3Like;
	dot( v: Vec3Like ): number;
	applyQuaternion( q: QuatLike ): Vec3Like;
}

/** Kwaternion (THREE.Quaternion). */
export interface QuatLike {
	x: number;
	y: number;
	z: number;
	w: number;
	setFromAxisAngle( axis: Vec3Like, angle: number ): QuatLike;
	premultiply( q: QuatLike ): QuatLike;
	normalize(): QuatLike;
}

/** Kamera z perspektywą (THREE.PerspectiveCamera). */
export interface CameraLike {
	readonly position: Vec3Like;
	readonly quaternion: QuatLike;
	readonly up: Vec3Like;
	fov: number;
	near: number;
	far: number;
	lookAt( target: Vec3Like ): void;
	updateProjectionMatrix(): void;
}

/** Moduł three: konstruktory wektora i kwaternionu. */
export interface ThreeLike {
	readonly Vector3: new ( x?: number, y?: number, z?: number ) => Vec3Like;
	readonly Quaternion: new () => QuatLike;
}
