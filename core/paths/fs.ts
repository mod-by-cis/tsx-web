/**
 * @project-metadata
 * @path ./core/paths/fs.ts
 * @module core/paths/fs
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description HostFs: interfejs dostępu do plików, niezależny od środowiska (Deno, przeglądarka).
 */

export interface DirEntry {
	readonly name: string;
	readonly isFile: boolean;
	readonly isDirectory: boolean;
}

export interface HostFs {
	/** Treść pliku UTF-8 albo null, gdy pliku nie ma. Inne błędy idą dalej. */
	readTextFile( url: URL ): Promise<string | null>;
	/** Czy pod adresem istnieje zwykły plik; false, gdy go nie ma. */
	isFile( url: URL ): Promise<boolean>;
	/** Bezpośrednia zawartość katalogu. */
	readDir( directory: URL ): AsyncIterable<DirEntry>;
	/** Strumień zawartości zwykłego pliku albo null, gdy go nie ma lub to nie plik. */
	openFileStream( url: URL ): Promise<ReadableStream<Uint8Array> | null>;
}

let provided: HostFs | undefined;

export function provideFs( fs: HostFs ): void {
	provided = fs;
}

export function hostFs(): HostFs {
	if ( provided === undefined ) {
		throw new Error( "tsx-web: brak adaptera plików — najpierw provideFs( … )" );
	}
	return provided;
}
