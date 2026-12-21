/**
 * @project-metadata
 * @path ./cli/deno-new/cli/core/cmd-prepare.ts
 * @module cli/deno-new/cli/core/cmd-prepare
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description uniwersalny silnik (zero wiedzy o domenie)
 */

export interface PreparedCommand<
	TCmd extends string = string,
	TLang extends string = string,
	TOptions extends Record<string, unknown> = Record<string, unknown>,
> {
	readonly cmd: TCmd;
	readonly lang: TLang;
	readonly dryRun: boolean;
	readonly executed: boolean;
	readonly description?: string;
	readonly options: TOptions;
}

export function prepareCommand<
	TCmd extends string,
	TLang extends string,
	TOptions extends Record<string, unknown> = Record<string, unknown>,
>( input: {
	readonly cmd: TCmd;
	readonly lang: TLang;
	readonly dryRun: boolean;
	readonly executed?: boolean;
	readonly description?: string;
	readonly options: TOptions;
} ): PreparedCommand<TCmd, TLang, TOptions> {
	return {
		cmd: input.cmd,
		lang: input.lang,
		dryRun: input.dryRun,
		executed: input.executed ?? false,
		...( input.description !== undefined ? { description: input.description } : {} ),
		options: input.options,
	};
}
