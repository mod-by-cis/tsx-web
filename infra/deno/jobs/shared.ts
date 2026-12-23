/**
 * @project-metadata
 * @path ./infra/deno/jobs/shared.ts
 * @module infra/deno/jobs/shared
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Wspólne pomocniki poleceń CLI: flagi, opcje, argumenty, wypis próbny (dry run).
 */

import type { PreparedCommand } from "../core/cmd-prepare.ts";
import type { Cmd, Lang } from "../config/config-reg.ts";

export function pickedFlags( prepared: PreparedCommand<Cmd, Lang> ): Set<string> {
	const raw = prepared.options.flags;
	return Array.isArray( raw ) ? new Set( raw.filter( ( x ): x is string => typeof x === "string" ) ) : new Set();
}

export function stringOption(
	prepared: PreparedCommand<Cmd, Lang>,
	key: string,
): string | undefined {
	const v = prepared.options[key];
	return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

export function cliArgs(
	prepared: PreparedCommand<Cmd, Lang>,
): readonly string[] {
	const v = prepared.options.args;
	return Array.isArray( v ) ? v.filter( ( x ): x is string => typeof x === "string" ) : [];
}

export function printDryRun(
	label: string,
	prepared: PreparedCommand<Cmd, Lang>,
	details: Record<string, unknown>,
): void {
	console.log(
		`[dry-run] ${label}: ${JSON.stringify( { cmd: prepared.cmd, lang: prepared.lang, ...details } )}`,
	);
}
