/**
 * @project-metadata
 * @path ./controls/listeners.ts
 * @module controls/listeners
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Lista słuchaczy zmian: wspólna część kontroli widoku 2D i 3D.
 */

/** Słuchacze zmian jednej wartości. `add` zwraca funkcję, która słuchacza wypisuje. */
export class Listeners<T> {
	readonly #all = new Set<( value: T ) => void>();

	add( listener: ( value: T ) => void ): () => void {
		this.#all.add( listener );
		return () => this.#all.delete( listener );
	}

	emit( value: T ): void {
		for ( const listener of this.#all ) listener( value );
	}
}
