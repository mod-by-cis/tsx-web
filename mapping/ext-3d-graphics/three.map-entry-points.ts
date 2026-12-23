/**
 * @project-metadata
 * @path ./mapping/ext-3d-graphics/three.map-entry-points.ts
 * @module mapping/ext-3d-graphics/three.map-entry-points
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Karta spisu: three (grafika 3D w WebGL), wejścia z pola exports w package.json.
 */

/*
 * three: grafika 3D w WebGL (Canvas3D, @h/canvas-3d).
 * Spis z pola `exports` w package.json: three 0.188.0. Wpis "./addons/*" prowadzi do examples/jsm/*.
 * Paczka three nie importuje: projekt podaje ją elementowi Canvas3D (`three={THREE}`), więc jest jedna kopia.
 */

import { library } from "../library.ts";

export const THREE = library( [
	[
		[ "three", "0.188.0" ],
	],
	[
		[ "three", "https://esm.sh/three@0.188.0", true ],
		[ "three/", "https://esm.sh/three@0.188.0/", true ],
	],
	[
		[ "three", "rdzeń: scena, kamery, światła, geometrie, materiały, WebGLRenderer; projekt podaje go elementowi Canvas3D", "available" ],
		[ "three/addons/controls/OrbitControls", "obracanie, przybliżanie i przesuwanie kamery myszą i palcem", "available" ],
		[ "three/addons/<ścieżka>", "dodatki z examples/jsm, np. three/addons/loaders/GLTFLoader", "available" ],
	],
] );
