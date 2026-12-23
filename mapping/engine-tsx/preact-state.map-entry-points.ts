/**
 * @project-metadata
 * @path ./mapping/engine-tsx/preact-state.map-entry-points.ts
 * @module mapping/engine-tsx/preact-state.map-entry-points
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Karta spisu: @preact/signals (stan), wejścia z pola exports w package.json.
 */

/*
 * Sygnały: wartości, które same powiadamiają o zmianie.
 * Spis z pola `exports` w package.json: @preact/signals 2.12.0, @preact/signals-core 1.15.0.
 */

import { library } from "../library.ts";

export const PREACT_SIGNALS = library( [
	[
		[ "@preact/signals", "2.12.0" ],
		[ "@preact/signals-core", "1.15.0" ],
	],
	[
		// ?external=…: gołe "preact" i "@preact/signals-core" w kodzie biblioteki rozwiązuje ta sama mapa — jeden egzemplarz
		[ "@preact/signals", "https://esm.sh/@preact/signals@2.12.0?external=preact,@preact/signals-core", true ],
		[ "@preact/signals/utils", "https://esm.sh/@preact/signals@2.12.0/utils?external=preact,@preact/signals-core,@preact/signals", true ],
		[ "@preact/signals-core", "https://esm.sh/@preact/signals-core@1.15.0", true ],
	],
	[
		[
			"@preact/signals",
			"sygnały w komponentach Preacta: signal, computed, effect, batch, untracked, action, asyncComputed, createModel; hooki useSignal, useComputed, useAsyncComputed, useSignalEffect, useModel; update",
			"available",
		],
		[ "@preact/signals/utils", "komponenty i hooki pomocnicze: Show, For, useLiveSignal, useSignalRef", "available" ],
		[ "@preact/signals-core", "sam silnik sygnałów, bez Preacta: signal, computed, effect, batch, untracked, action, createModel", "available" ],
	],
] );
