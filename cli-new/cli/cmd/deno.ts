// cli/cmd/deno.ts
/**
 * @project-metadata
 * @module cli/cmd/deno
 * @description Deklaracja typów środowiska Deno używanych przez warstwę TUI.
 */

declare const Deno: {
	readonly stdin: {
		setRaw(mode: boolean): void;
		read(buffer: Uint8Array): Promise<number | null>;
	};
	readonly stdout: {
		writeSync(data: Uint8Array): number;
	};
	consoleSize?(): { columns: number; rows: number };
	exit(code: number): never;
};

export default Deno;
