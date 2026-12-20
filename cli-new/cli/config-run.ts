// cli/config-run.ts — potoki opcji i callbacki wykonawcze tsx-web
import type { PreparedCommand } from "./cmd/cmd-prepare.ts";
import { Cmd, type Lang, registry } from "./config-reg.ts";
import type { registry_tui } from "./config-tui.ts";

export type CommandHandler = (
	prepared: PreparedCommand<Cmd, Lang>,
	ctx: { readonly registry: typeof registry; readonly tui: typeof registry_tui },
) => Promise<void> | void;

export const commandHandlers: Record<Cmd, CommandHandler> = {
	[Cmd.Init]: (prepared) => {
		// tu mapujesz prepared.options (m.in. target -> title, flags, --repo, --page-lang)
		// na wywołanie init z zachowaniem domyślnego trybu bez Node
		void prepared;
	},
	[Cmd.Outdated]: () => {},
	[Cmd.Libs]: () => {},
	[Cmd.New]: () => {},
	[Cmd.Routes]: () => {},
	[Cmd.Doctor]: () => {},
	[Cmd.FixTypes]: () => {},
	[Cmd.CheckRemap]: () => {},
	[Cmd.FixRemap]: () => {},
	[Cmd.List]: () => {},
	[Cmd.Stop]: () => {},
};
