/**
 * @project-metadata
 * @path ./infra/deno/runtime.ts
 * @module infra/deno/runtime
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Punkt podłączenia środowiska uruchomieniowego Deno oraz punkt wejścia CLI/TUI dla mod-new.ts.
 */

import { provideFs } from "../../core/paths/fs.ts";
import type { FlagSpec } from "./core/cmd-reg.ts";
import type { Lang } from "./config/config-msg.ts";
import type { Cmd } from "./config/config-reg.ts";
import { denoFs } from "./fs.ts";

/** Katalog główny paczki — przy zmianie głębokości folderu runtime poprawiasz tylko `../../` tutaj. */
export const PACKAGE_ROOT = new URL( "../../", import.meta.url );

export type ServerAddress = Deno.Addr;

export { denoFs };
export { exportPages } from "./jobs/export.ts";
export { pickFreePort } from "./jobs/dev/port.ts";
export { printRoutes, ROUTES_ARG } from "./jobs/routes.ts";
export { DOCTOR_ARG } from "./jobs/doctor/report.ts";
export { runSiteChecks } from "./jobs/doctor/site-checks.ts";
export { RELOAD, RELOAD_SCRIPT, RELOAD_STREAM_PATH, reloadStream } from "./jobs/dev/reload.ts";
export { onOpen } from "./jobs/servers/sign-in.ts";

export function getArgs(): readonly string[] {
	return Deno.args;
}

export function exit( code = 0 ): never {
	Deno.exit( code );
}

interface ParsedArgs {
	readonly ui: boolean;
	readonly help: boolean;
	readonly version: boolean;
	readonly dryRun: boolean;
	readonly altScreen?: boolean;
	readonly lang?: Lang;
	readonly positional: readonly string[];
}

/** Główny punkt wejścia CLI/TUI (wywoływany z mod-new.ts lub bezpośrednio). */
export async function runCli(
	args: readonly string[] = Deno.args,
): Promise<never> {
	provideFs( denoFs );
	const [
		{ prepareCommand },
		{ extractFlagEntries, extractSubEntries, flagTakesValue, isRequired },
		{ dialogs, Lang: LangEnum },
		{ Cmd: CmdEnum, registry },
		{ registry_tui },
		{ commandHandlers },
	] = await Promise.all( [
		import( "./core/cmd-prepare.ts" ),
		import( "./core/cmd-reg.ts" ),
		import( "./config/config-msg.ts" ),
		import( "./config/config-reg.ts" ),
		import( "./config/config-tui.ts" ),
		import( "./config/config-run.ts" ),
	] );

	/** Parsuje flagi główne oraz argumenty pozycyjne wiersza poleceń. */
	function parseArgs( rawArgs: readonly string[] ): ParsedArgs {
		let ui = false;
		let help = false;
		let version = false;
		let dryRun = false;
		let altScreen: boolean | undefined;
		let lang: Lang | undefined;
		const positional: string[] = [];

		for ( let i = 0; i < rawArgs.length; i++ ) {
			const token = rawArgs[i];
			if ( token === undefined ) continue;
			if ( token === "--ui" ) {
				ui = true;
				continue;
			}
			if ( token === "-h" || token === "--help" ) {
				help = true;
				continue;
			}
			if ( token === "-v" || token === "--version" ) {
				version = true;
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
				const next = rawArgs[++i];
				if ( next !== LangEnum.En && next !== LangEnum.Pl ) {
					throw new Error(
						`Invalid value "${next ?? ""}" for --lang. Allowed: ${LangEnum.En}, ${LangEnum.Pl}`,
					);
				}
				lang = next;
				continue;
			}
			if ( token.startsWith( "--lang=" ) ) {
				const val = token.slice( "--lang=".length );
				if ( val !== LangEnum.En && val !== LangEnum.Pl ) {
					throw new Error(
						`Invalid value "${val}" for --lang. Allowed: ${LangEnum.En}, ${LangEnum.Pl}`,
					);
				}
				lang = val;
				continue;
			}
			positional.push( token );
		}

		return {
			ui,
			help,
			version,
			dryRun,
			...( altScreen !== undefined ? { altScreen } : {} ),
			...( lang !== undefined ? { lang } : {} ),
			positional,
		};
	}

	const folderArgCmds: ReadonlySet<Cmd> = new Set( [
		CmdEnum.Outdated,
		CmdEnum.FixTypes,
		CmdEnum.CheckRemap,
		CmdEnum.FixRemap,
	] );

	/** Parsuje podkomendę, flagi i argumenty komendy w trybie CLI do formatu zgodnego z TUI. */
	function parseCommandOptions(
		cmd: Cmd,
		tokens: readonly string[],
		lang: Lang,
	): Record<string, unknown> {
		const t = ( en: string, pl: string ): string => lang === LangEnum.Pl ? pl : en;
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
					throw new Error(
						t( `Unknown option: ${rawName}`, `Nieznana opcja: ${rawName}` ),
					);
				}
				const [ flagKey, fSpec ] = matched;
				if ( flagTakesValue( flagKey, fSpec ) ) {
					const val = inlineVal ?? tokens[++i];
					if (
						val === undefined
						|| ( inlineVal === undefined && val.startsWith( "-" ) )
					) {
						throw new Error(
							t(
								`Option ${rawName} requires a value.`,
								`Opcja ${rawName} wymaga wartości.`,
							),
						);
					}
					if (
						fSpec.value?.allowedValues
						&& !fSpec.value.allowedValues.includes( val )
					) {
						throw new Error(
							t(
								`Invalid value "${val}" for ${rawName}. Allowed: ${fSpec.value.allowedValues.join( ", " )}`,
								`Nieprawidłowa wartość „${val}” dla ${rawName}. Dozwolone: ${fSpec.value.allowedValues.join( ", " )}`,
							),
						);
					}
					if ( fSpec.value?.pattern && !fSpec.value.pattern.test( val ) ) {
						throw new Error(
							t(
								`Invalid format "${val}" for ${rawName}.`,
								`Nieprawidłowy format „${val}” dla ${rawName}.`,
							),
						);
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
					throw new Error(
						t(
							`Missing required value for "${subKey}".`,
							`Brak wymaganej wartości dla „${subKey}”.`,
						),
					);
				}
				if (
					targetVal !== ""
					&& subSpec.value?.allowedValues
					&& !subSpec.value.allowedValues.includes( targetVal )
				) {
					throw new Error(
						t(
							`Invalid value "${targetVal}". Allowed: ${subSpec.value.allowedValues.join( ", " )}`,
							`Nieprawidłowa wartość „${targetVal}”. Dozwolone: ${subSpec.value.allowedValues.join( ", " )}`,
						),
					);
				}
				if (
					targetVal !== ""
					&& subSpec.value?.pattern
					&& !subSpec.value.pattern.test( targetVal )
				) {
					throw new Error(
						t(
							`Invalid value "${targetVal}" for "${subKey}".`,
							`Nieprawidłowa wartość „${targetVal}” dla „${subKey}”.`,
						),
					);
				}
			}
		} else if ( firstPos !== undefined && subEntries.length > 0 ) {
			throw new Error(
				t(
					`Unknown subcommand "${firstPos}" for "${cmd}".`,
					`Nieznana podkomenda „${firstPos}” dla „${cmd}”.`,
				),
			);
		} else if (
			subEntries.length > 0
			&& subEntries.every( ( [ , s ] ) => isRequired( s ) )
		) {
			throw new Error(
				t(
					`Missing required argument for "${cmd}".`,
					`Brak wymaganego argumentu dla „${cmd}”.`,
				),
			);
		}

		const remainingArgs = restPositional.slice( posIdx );
		const maxRemaining = subEntries.length > 0 ? 0 : folderArgCmds.has( cmd ) ? 1 : 0;
		if ( remainingArgs.length > maxRemaining ) {
			const extra = remainingArgs[maxRemaining];
			throw new Error(
				t(
					`Unexpected argument "${extra}" for "${cmd}".`,
					`Nieoczekiwany argument „${extra}” dla „${cmd}”.`,
				),
			);
		}

		options.args = remainingArgs;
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

	let parsed: ParsedArgs;
	try {
		parsed = parseArgs( args );
	} catch ( error ) {
		console.error( error instanceof Error ? error.message : String( error ) );
		Deno.exit( 1 );
	}
	const { ui, help, version, dryRun, altScreen, lang: argLang, positional } = parsed;
	if ( version ) {
		// wersja, źródło (dysk przy `links` albo JSR) i commit — przed wszystkim innym, bez komendy
		const { printVersion } = await import( "./jobs/version.ts" );
		await printVersion( argLang ?? dialogs.getDefaultLang() );
		Deno.exit( 0 );
	}
	if ( altScreen !== undefined ) dialogs.setAltScreen( altScreen );

	const resolvedCmd = positional[0] ? registry.resolve( positional[0] ) : undefined;

	if ( !ui ) {
		const lang = argLang ?? dialogs.getDefaultLang();
		if ( resolvedCmd ) {
			if ( help ) {
				console.log( registry.renderCommandGuide( resolvedCmd, lang ) );
				Deno.exit( 0 );
			}
			let cliOptions: Record<string, unknown>;
			try {
				cliOptions = parseCommandOptions(
					resolvedCmd,
					positional.slice( 1 ),
					lang,
				);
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
			Deno.exit( 0 );
		}
		if ( positional[0] !== undefined && !help ) {
			console.error(
				lang === LangEnum.Pl ? `Nieznana komenda: ${positional[0]}\n` : `Unknown command: ${positional[0]}\n`,
			);
			console.error( registry.renderGuide( lang ) );
			Deno.exit( 1 );
		}
		console.log( registry.renderGuide( lang ) );
		Deno.exit( 0 );
	}

	const lang = argLang ?? ( await askLanguage() );
	const cmd: Cmd = resolvedCmd
		?? ( await registry_tui.selectCommand(
			dialogs.get( lang ).selectCommandLabel,
			lang,
		) );
	if ( help ) {
		console.log( registry.renderCommandGuide( cmd, lang ) );
		Deno.exit( 0 );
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
	Deno.exit( 0 );
}

if ( import.meta.main ) {
	await runCli();
}
