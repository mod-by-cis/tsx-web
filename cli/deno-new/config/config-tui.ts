/**
 * @project-metadata
 * @path ./cli/deno-new/cli/config/config-tui.ts
 * @module cli/deno-new/cli/config/config-tui
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Rejestracja przepływów TUI dla wszystkich komend z `registry`.
 */

import { CommandTui, type TuiStep } from "../core/cmd-tui.ts";
import { dialogs, Lang } from "./config-msg.ts";
import { Cmd, registry, SubInit, SubInitFlag, SubLibs, SubNew, SubNewFlag, SubStop } from "./config-reg.ts";

const compactSteps = (
	steps: ReadonlyArray<TuiStep<Record<string, unknown>> | undefined>,
): readonly TuiStep<Record<string, unknown>>[] => steps.filter( ( s ): s is TuiStep<Record<string, unknown>> => s !== undefined );

const baseTui = new CommandTui( registry, Lang.En, {
	altScreen: () => dialogs.getAltScreen(),
	echoChoices: () => dialogs.getEchoChoices(),
	boolFlagsLabel: ( lang ) => dialogs.get( lang as Lang ).boolFlagsLabel,
} );

const initBoolFlags: readonly SubInitFlag[] = [
	SubInitFlag.NoTipVsCode,
	SubInitFlag.NoTypes,
	SubInitFlag.NoGit,
	SubInitFlag.NoGitAttr,
	SubInitFlag.NoGitIgnore,
	SubInitFlag.NoGitHookPreCommit,
	SubInitFlag.KeepVendor,
];

const initValueFlags: readonly SubInitFlag[] = [
	SubInitFlag.RepoName,
	SubInitFlag.PageLang,
];

const newWithCssSubcommands: ReadonlySet<string> = new Set( [
	SubNew.Page,
	SubNew.Hydration,
	SubNew.Element,
	SubNew.Fragment,
	SubNew.Layout,
] );

export const registry_tui = baseTui.registerFlows( {
	[Cmd.Init]: compactSteps( [
		baseTui.boolFlagsStep( Cmd.Init, "flags", SubInit.PageName, initBoolFlags ),
		...baseTui.valueSteps( Cmd.Init, SubInit.PageName, initValueFlags ),
	] ),
	[Cmd.Libs]: compactSteps( [
		baseTui.subcommandSelectStep( Cmd.Libs ),
		...baseTui.valueSteps( Cmd.Libs, SubLibs.Lib ),
	] ),
	[Cmd.New]: compactSteps( [
		baseTui.subcommandSelectStep( Cmd.New ),
		baseTui.boolFlagsStep(
			Cmd.New,
			"flags",
			SubNew.Page,
			[ SubNewFlag.NoCss ],
			( state ) =>
				typeof state.subcommand === "string"
				&& newWithCssSubcommands.has( state.subcommand ),
		),
		...Object.values( SubNew ).flatMap( ( sub ) => baseTui.valueSteps( Cmd.New, sub ) ),
	] ),
	[Cmd.Stop]: compactSteps( [
		baseTui.subcommandSelectStep( Cmd.Stop ),
		...baseTui.valueSteps( Cmd.Stop, SubStop.Port ),
	] ),
	[Cmd.Outdated]: [],
	[Cmd.Routes]: [],
	[Cmd.Doctor]: [],
	[Cmd.FixTypes]: [],
	[Cmd.CheckRemap]: [],
	[Cmd.FixRemap]: [],
	[Cmd.List]: [],
} );
