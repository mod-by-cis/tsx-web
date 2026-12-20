// ./mod.ts
/**
 * @project-metadata
 * @module mod
 * @description Punkt wejścia CLI/TUI dla Deno bez zależności zewnętrznych.
 */

import { prepareCommand } from "./cli/cmd/cmd-prepare.ts";
import { dialogs, Lang } from "./cli/config-msg.ts";
import { Cmd, registry } from "./cli/config-reg.ts";
import { registry_tui } from "./cli/config-tui.ts";

interface ParsedArgs {
	readonly ui: boolean;
	readonly help: boolean;
	readonly dryRun: boolean;
	readonly altScreen?: boolean;
	readonly lang?: Lang;
	readonly positional: readonly string[];
}

/** Parsuje flagi główne oraz argumenty pozycyjne wiersza poleceń. */
function parseArgs(args: readonly string[]): ParsedArgs {
	let ui = false;
	let help = false;
	let dryRun = false;
	let altScreen: boolean | undefined;
	let lang: Lang | undefined;
	const positional: string[] = [];

	for (let i = 0; i < args.length; i++) {
		const token = args[i];
		if (token === "--ui") {
			ui = true;
			continue;
		}
		if (token === "-h" || token === "--help") {
			help = true;
			continue;
		}
		if (token === "--dry-run") {
			dryRun = true;
			continue;
		}
		if (token === "--alt-screen") {
			altScreen = true;
			continue;
		}
		if (token === "--no-alt-screen") {
			altScreen = false;
			continue;
		}
		if (token === "--lang") {
			const next = args[i + 1];
			if (next === Lang.En || next === Lang.Pl) {
				lang = next;
				i++;
			}
			continue;
		}
		if (token.startsWith("--lang=")) {
			const val = token.slice("--lang=".length);
			if (val === Lang.En || val === Lang.Pl) {
				lang = val;
			}
			continue;
		}
		positional.push(token);
	}

	return { ui, help, dryRun, altScreen, lang, positional };
}

/** Pyta użytkownika o język CLI w interaktywnym selektorze. */
async function askLanguage(initialLang?: Lang): Promise<Lang> {
	const bundle = dialogs.get(initialLang);
	return await registry_tui.select<Lang>({
		label: bundle.selectLangLabel,
		initialValue: initialLang ?? dialogs.getDefaultLang(),
		options: [...bundle.selectLangOptions],
	});
}

/** Główna funkcja uruchamiająca tryb pomocy, podglądu lub TUI. */
async function main(): Promise<void> {
	const { ui, help, dryRun, altScreen, lang: argLang, positional } = parseArgs(Deno.args);

	if (altScreen !== undefined) {
		dialogs.setAltScreen(altScreen);
	}

	const resolvedCmd = positional[0] ? registry.resolve(positional[0]) : undefined;

	if (!ui) {
		const lang = argLang ?? (await askLanguage());
		if (resolvedCmd) {
			console.log(registry.renderCommandGuide(resolvedCmd, lang));
			if (dryRun) {
				const prepared = prepareCommand({
					cmd: resolvedCmd,
					lang,
					dryRun: true,
					description: registry.getSpec(resolvedCmd)?.describe(lang),
					options: {},
				});
				console.log(JSON.stringify(prepared, null, 2));
			}
			return;
		}

		console.log(registry.renderGuide(lang));
		return;
	}

	const lang = argLang ?? (await askLanguage());
	const cmd: Cmd =
		resolvedCmd ??
		(await registry_tui.selectCommand(
			dialogs.get(lang).selectCommandLabel,
			lang,
		));

	if (help) {
		console.log(registry.renderCommandGuide(cmd, lang));
		return;
	}

	const steps = registry_tui.getFlow(cmd);
	const selected = steps
		? await registry_tui.runFlow<Record<string, unknown>>({
				initialState: { lang, cmd, dryRun },
				steps,
			})
		: { lang, cmd, dryRun };

	const prepared = prepareCommand({
		cmd,
		lang,
		dryRun,
		description: registry.getSpec(cmd)?.describe(lang),
		options: selected,
	});

	console.log(JSON.stringify(prepared, null, 2));
}

if (import.meta.main) {
	await main();
}
