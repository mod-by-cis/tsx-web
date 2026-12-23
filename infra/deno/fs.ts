/**
 * @project-metadata
 * @path ./infra/deno/fs.ts
 * @module infra/deno/fs
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description denoFs: HostFs zrealizowany przez API Deno.
 */

import type { DirEntry, HostFs } from "../../core/paths/fs.ts";

export const denoFs: HostFs = {
	async readTextFile( url ) {
		try {
			return await Deno.readTextFile( url );
		} catch ( error ) {
			if ( error instanceof Deno.errors.NotFound ) return null;
			throw error;
		}
	},

	async isFile( url ) {
		try {
			return ( await Deno.stat( url ) ).isFile;
		} catch ( error ) {
			if ( error instanceof Deno.errors.NotFound ) return false;
			throw error;
		}
	},

	async *readDir( directory ): AsyncGenerator<DirEntry> {
		for await ( const entry of Deno.readDir( directory ) ) {
			yield {
				name: entry.name,
				isFile: entry.isFile,
				isDirectory: entry.isDirectory,
			};
		}
	},

	async openFileStream( url ) {
		try {
			// stat przed open: na Windows próba otwarcia katalogu z read:true potrafi rzucić PermissionDenied zamiast IsADirectory
			if ( !( await Deno.stat( url ) ).isFile ) return null;
			const file = await Deno.open( url, { read: true } );
			return file.readable;
		} catch ( error ) {
			if ( error instanceof Deno.errors.NotFound ) return null;
			throw error;
		}
	},
};
