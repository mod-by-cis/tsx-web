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
import { extractFlagEntries, extractSubEntries, type FlagSpec, flagTakesValue, isRequired } from "./cli/core/cmd-reg.ts";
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

/** Parsuje podkomendę, flagi i argumenty komendy w trybie CLI do formatu zgodnego z TUI. */
function parseCommandOptions(
	cmd: Cmd,
	tokens: readonly string[],
): Record<string, unknown> {
	const spec = registry.getSpec( cmd );
	if ( !spec ) return { args: [ ...tokens ] };

	const subEntries = extractSubEntries( spec.subcommands );
	const flagMap = new Map<string, readonly [ string, FlagSpec<Lang> ]>();

	const addFlags = (
		entries: ReadonlyArray<readonly [ string, FlagSpec<Lang> ]>,
	) => {
		for ( const [ key, fSpec ] of entries ) {
			const primary = key.split( /\s+/ )[0];
			if ( primary ) flagMap.set( primary, [ key, fSpec ] );
			for ( const alias of fSpec.aliases ?? [] ) {
				const cleanAlias = alias.split( /\s+/ )[0];
				if ( cleanAlias ) flagMap.set( cleanAlias, [ key, fSpec ] );
			}
		}
	};

	addFlags( extractFlagEntries( spec.flags ) );
	for ( const [ , subSpec ] of subEntries ) {
		addFlags( extractFlagEntries( subSpec.flags ) );
	}

	const options: Record<string, unknown> = {};
	const picked: string[] = [];
	const restPositional: string[] = [];

	for ( let i = 0; i < tokens.length; i++ ) {
		const token = tokens[i];
		if ( token === undefined ) continue;

		if ( token.startsWith( "-" ) ) {
			const eqIdx = token.indexOf( "=" );
			const rawName = eqIdx >= 0 ? token.slice( 0, eqIdx ) : token;
			const inlineVal = eqIdx >= 0 ? token.slice( eqIdx + 1 ) : undefined;
			const matched = flagMap.get( rawName );
			if ( !matched ) {
				throw new Error( `Unknown option: ${rawName}` );
			}
			const [ flagKey, fSpec ] = matched;
			if ( flagTakesValue( flagKey, fSpec ) ) {
				const val = inlineVal ?? tokens[++i];
				if (
					val === undefined
					|| ( inlineVal === undefined && val.startsWith( "-" ) )
				) {
					throw new Error( `Option ${rawName} requires a value.` );
				}
				if (
					fSpec.value?.allowedValues
					&& !fSpec.value.allowedValues.includes( val )
				) {
					throw new Error(
						`Invalid value "${val}" for ${rawName}. Allowed: ${fSpec.value.allowedValues.join( ", " )}`,
					);
				}
				if ( fSpec.value?.pattern && !fSpec.value.pattern.test( val ) ) {
					throw new Error( `Invalid format "${val}" for ${rawName}.` );
				}
				options[flagKey] = val;
			} else if ( !picked.includes( flagKey ) ) {
				picked.push( flagKey );
			}
			continue;
		}

		restPositional.push( token );
	}

	if ( picked.length > 0 ) options.flags = picked;

	let posIdx = 0;
	const firstPos = restPositional[0];
	let matchedSub: (typeof subEntries)[number] | undefined;

	if ( firstPos !== undefined && subEntries.length > 0 ) {
		const namedSub = subEntries.find( ( [ subKey, subSpec ] ) => {
			if ( subKey.startsWith( "<" ) ) return false;
			const keyword = subKey.split( /\s+/ )[0];
			return (
				keyword === firstPos || ( subSpec.aliases?.includes( firstPos ) ?? false )
			);
		} );

		if ( namedSub ) {
			matchedSub = namedSub;
			options.subcommand = namedSub[0];
			posIdx = 1;
			if ( namedSub[1].acceptsValue && restPositional[1] !== undefined ) {
				options.target = restPositional[1];
				posIdx = 2;
			}
		} else {
			const valueSub = subEntries.find( ( [ subKey ] ) => subKey.startsWith( "<" ) );
			if ( valueSub ) {
				matchedSub = valueSub;
				options.subcommand = valueSub[0];
				options.target = firstPos;
				posIdx = 1;
			}
		}
	}

	if ( matchedSub ) {
		const [ subKey, subSpec ] = matchedSub;
		if ( subSpec.acceptsValue ) {
			const targetVal = typeof options.target === "string" ? options.target : "";
			if ( isRequired( subSpec ) && targetVal.trim() === "" ) {
				throw new Error( `Missing required value for "${subKey}".` );
			}
			if (
				targetVal !== ""
				&& subSpec.value?.allowedValues
				&& !subSpec.value.allowedValues.includes( targetVal )
			) {
				throw new Error(
					`Invalid value "${targetVal}". Allowed: ${subSpec.value.allowedValues.join( ", " )}`,
				);
			}
			if (
				targetVal !== ""
				&& subSpec.value?.pattern
				&& !subSpec.value.pattern.test( targetVal )
			) {
				throw new Error( `Invalid value "${targetVal}" for "${subKey}".` );
			}
		}
	} else if (
		subEntries.length > 0
		&& subEntries.every( ( [ , s ] ) => isRequired( s ) )
	) {
		throw new Error( `Missing required argument for "${cmd}".` );
	}

	options.args = restPositional.slice( posIdx );
	return options;
}

/** Pyta użytkownika o język CLI w interaktywnym selektorze. */
async function askLanguage( initialLang?: Lang ): Promise<Lang> {
	if ( !Deno.stdin.isTerminal() ) return initialLang ?? dialogs.getDefaultLang();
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
		const lang = argLang ?? dialogs.getDefaultLang();
		if ( resolvedCmd ) {
			if ( help ) {
				console.log( registry.renderCommandGuide( resolvedCmd, lang ) );
				return;
			}
			let cliOptions: Record<string, unknown>;
			try {
				cliOptions = parseCommandOptions( resolvedCmd, positional.slice( 1 ) );
			} catch ( error ) {
				console.error( error instanceof Error ? error.message : String( error ) );
				console.error( registry.renderCommandGuide( resolvedCmd, lang ) );
				Deno.exit( 1 );
			}
			const description = registry.getSpec( resolvedCmd )?.describe( lang );
			const prepared = prepareCommand( {
				cmd: resolvedCmd,
				lang,
				dryRun,
				...( description !== undefined ? { description } : {} ),
				options: cliOptions,
			} );
			await commandHandlers[resolvedCmd]( prepared, {
				registry,
				tui: registry_tui,
			} );
			return;
		}
		if ( positional[0] !== undefined && !help ) {
			console.error( `Unknown command: ${positional[0]}\n` );
			console.error( registry.renderGuide( lang ) );
			Deno.exit( 1 );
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
