/**
 * @project-metadata
 * @path ./controls/pointer-off.ts
 * @module controls/pointer-off
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Blokady offMov i offRot: wyłączają reakcję widoku na mysz i dotyk; suwaki działają dalej.
 */

/**
 * Blokady widoku 2D i 3D. Blokada nie zatrzymuje widoku: wyłącza tylko reakcję na mysz i dotyk na scenie.
 * Suwaki, przyciski i kółka działają dalej.
 *
 * - `offMov` — bez przesuwania i zoomu myszą i dotykiem;
 * - `offRot` — bez obrotu myszą i dotykiem.
 *
 * ```ts
 * import { PointerOff } from "@cis/tsx-web/controls/pointer-off";
 *
 * const off = new PointerOff();
 * off.toggle( "offRot" ); // przycisk blokady obrotu
 * off.listen( ( { offMov, offRot } ) => pokaz( offMov, offRot ) );
 * ```
 *
 * @module
 */
import { Listeners } from "./listeners.ts";

/** Nazwa blokady. */
export type OffKey = "offMov" | "offRot";

/** Stan obu blokad. */
export type OffState = Readonly<Record<OffKey, boolean>>;

/** Blokady reakcji na mysz i dotyk. */
export class PointerOff {
	#state: OffState;
	readonly #listeners = new Listeners<OffState>();

	constructor( state: OffState = { offMov: false, offRot: false } ) {
		this.#state = state;
	}

	/** Stan obu blokad. */
	read(): OffState {
		return this.#state;
	}

	/** Włącza albo wyłącza blokadę. */
	set( key: OffKey, value: boolean ): void {
		if ( this.#state[key] === value ) return;
		this.#state = { ...this.#state, [key]: value };
		this.#listeners.emit( this.#state );
	}

	/** Przełącza blokadę (przycisk). */
	toggle( key: OffKey ): void {
		this.set( key, !this.#state[key] );
	}

	/** Słuchacz zmian; zwraca funkcję, która go wypisuje. */
	listen( listener: ( state: OffState ) => void ): () => void {
		return this.#listeners.add( listener );
	}
}
