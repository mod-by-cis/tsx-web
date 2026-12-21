/**
 * @project-metadata
 * @path ./cli/deno-new/cli/mock/deno.ts
 * @module cli/deno-new/cli/mock/deno
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description  Deklaracja typów środowiska Deno używanych przez warstwę TUI..
 */

declare const Deno: {
	readonly stdin: {
		setRaw( mode: boolean ): void;
		read( buffer: Uint8Array ): Promise<number | null>;
	};
	readonly stdout: {
		writeSync( data: Uint8Array ): number;
	};
	consoleSize?(): { columns: number; rows: number };
	exit( code: number ): never;
};

export default Deno;
