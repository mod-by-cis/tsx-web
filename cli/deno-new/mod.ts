/**
 * @project-metadata
 * @path ./cli/deno-new/mod.ts
 * @module mod
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Punkt wejścia CLI/TUI dla Deno bez zależności zewnętrznych.
 */

import { prepareCommand } from "./cli/core/cmd-prepare.ts";
import { dialogs, Lang } from "./cli/config/config-msg.ts";
import { type Cmd, registry } from "./cli/config/config-reg.ts";
import { registry_tui } from "./cli/config/config-tui.ts";
import { commandHandlers } from "./cli/config/config-run.ts";

interface ParsedArgs {
	readonly ui: boolean;
	readonly help: boolean;
	readonly dryRun: boolean;
	readonly altScreen?: boolean;
	readonly lang?: Lang;
	readonly positional: readonly string[];
}

/** Parsuje flagi główne oraz argumenty pozycyjne wiersza poleceń. */
function parseArgs( args: readonly string[] ): ParsedArgs {
	let ui = false;
	let help = false;
	let dryRun = false;
	let altScreen: boolean | undefined;
	let lang: Lang | undefined;
	const positional: string[] = [];

	for ( let i = 0; i < args.length; i++ ) {
		const token = args[i];
		if ( token === undefined ) continue;
		if ( token === "--ui" ) {
			ui = true;
			continue;
		}
		if ( token === "-h" || token === "--help" ) {
			help = true;
			continue;
		}
		if ( token === "--dry-run" ) {
			dryRun = true;
			continue;
		}
		if ( token === "--alt-screen" ) {
			altScreen = true;
			continue;
		}
		if ( token === "--no-alt-screen" ) {
			altScreen = false;
			continue;
		}
		if ( token === "--lang" ) {
			const next = args[i + 1];
			if ( next === Lang.En || next === Lang.Pl ) {
				lang = next;
				i++;
			}
			continue;
		}
		if ( token.startsWith( "--lang=" ) ) {
			const val = token.slice( "--lang=".length );
			if ( val === Lang.En || val === Lang.Pl ) lang = val;
			continue;
		}
		positional.push( token );
	}

	return {
		ui,
		help,
		dryRun,
		...( altScreen !== undefined ? { altScreen } : {} ),
		...( lang !== undefined ? { lang } : {} ),
		positional,
	};
}

/** Pyta użytkownika o język CLI w interaktywnym selektorze. */
async function askLanguage( initialLang?: Lang ): Promise<Lang> {
	const bundle = dialogs.get( initialLang );
	return await registry_tui.select<Lang>( {
		label: bundle.selectLangLabel,
		initialValue: initialLang ?? dialogs.getDefaultLang(),
		options: [ ...bundle.selectLangOptions ],
	} );
}

/** Główny punkt wejścia nowego CLI/TUI (wywoływany z głównego mod.ts lub bezpośrednio). */
export async function runCli(
	args: readonly string[] = Deno.args,
): Promise<void> {
	const {
		ui,
		help,
		dryRun,
		altScreen,
		lang: argLang,
		positional,
	} = parseArgs( args );
	if ( altScreen !== undefined ) dialogs.setAltScreen( altScreen );

	const resolvedCmd = positional[0] ? registry.resolve( positional[0] ) : undefined;

	if ( !ui ) {
		const lang = argLang ?? ( await askLanguage() );
		if ( resolvedCmd ) {
			console.log( registry.renderCommandGuide( resolvedCmd, lang ) );
			const description = registry.getSpec( resolvedCmd )?.describe( lang );
			const prepared = prepareCommand( {
				cmd: resolvedCmd,
				lang,
				dryRun,
				...( description !== undefined ? { description } : {} ),
				options: { args: positional.slice( 1 ) },
			} );
			await commandHandlers[resolvedCmd]( prepared, {
				registry,
				tui: registry_tui,
			} );
			return;
		}
		console.log( registry.renderGuide( lang ) );
		return;
	}

	const lang = argLang ?? ( await askLanguage() );
	const cmd: Cmd = resolvedCmd
		?? ( await registry_tui.selectCommand(
			dialogs.get( lang ).selectCommandLabel,
			lang,
		) );
	if ( help ) {
		console.log( registry.renderCommandGuide( cmd, lang ) );
		return;
	}

	const steps = registry_tui.getFlow( cmd );
	const selected = steps
		? await registry_tui.runFlow<Record<string, unknown>>( {
			initialState: { lang, cmd, dryRun },
			steps,
		} )
		: { lang, cmd, dryRun };

	const description = registry.getSpec( cmd )?.describe( lang );
	const prepared = prepareCommand( {
		cmd,
		lang,
		dryRun,
		...( description !== undefined ? { description } : {} ),
		options: selected,
	} );
	await commandHandlers[cmd]( prepared, { registry, tui: registry_tui } );
}

if ( import.meta.main ) {
	await runCli( Deno.args );
	Deno.exit( 0 );
}
