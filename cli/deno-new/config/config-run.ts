/**
 * @project-metadata
 * @path ./cli/deno-new/cli/config/config-run.ts
 * @module cli/deno-new/cli/config/config-run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Potoki opcji i callbacki wykonawcze tsx-web
 */

import type { PreparedCommand } from "../core/cmd-prepare.ts";
import { Cmd, type Lang, type registry } from "./config-reg.ts";
import type { registry_tui } from "./config-tui.ts";
import { runInitJob } from "../jobs/init/run.ts";
import { runNewJob } from "../jobs/new/run.ts";
import { runLibsJob } from "../jobs/libs/run.ts";
import { runOutdatedJob } from "../jobs/outdated/run.ts";
import { runRoutesJob } from "../jobs/routes/run.ts";
import { runDoctorJob } from "../jobs/doctor/run.ts";
import { runFixTypesJob } from "../jobs/fix-types/run.ts";
import { runCheckRemapJob } from "../jobs/remap/check.ts";
import { runFixRemapJob } from "../jobs/remap/fix.ts";
import { runListServersJob } from "../jobs/servers/list.ts";
import { runStopServersJob } from "../jobs/servers/stop.ts";

export interface RunContext {
	readonly registry: typeof registry;
	readonly tui: typeof registry_tui;
}

export type CommandHandler = (
	prepared: PreparedCommand<Cmd, Lang>,
	ctx: RunContext,
) => Promise<void> | void;

export const commandHandlers: Record<Cmd, CommandHandler> = {
	[Cmd.Init]: runInitJob,
	[Cmd.Outdated]: runOutdatedJob,
	[Cmd.Libs]: runLibsJob,
	[Cmd.New]: runNewJob,
	[Cmd.Routes]: runRoutesJob,
	[Cmd.Doctor]: runDoctorJob,
	[Cmd.FixTypes]: runFixTypesJob,
	[Cmd.CheckRemap]: runCheckRemapJob,
	[Cmd.FixRemap]: runFixRemapJob,
	[Cmd.List]: runListServersJob,
	[Cmd.Stop]: runStopServersJob,
};
