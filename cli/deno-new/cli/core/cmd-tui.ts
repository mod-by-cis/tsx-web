/**
 * @project-metadata
 * @path ./cli/deno-new/cli/core/cmd-tui.ts
 * @module cli/deno-new/cli/core/cmd-tui
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Interaktywny silnik TUI (raw mode, tabele, kroki przepływu).
 */

import { type CommandRegistry, type EnumValue, extractFlagEntries, extractSubEntries, isRequired } from "./cmd-reg.ts";
import Deno from "../mock/deno.ts";

export interface TuiSelectOption<TValue extends string = string> {
	readonly label: string;
	readonly value: TValue;
	readonly hint?: string;
}

export interface TuiTextOptions {
	readonly label: string;
	readonly defaultValue?: string;
	readonly validate?: ( value: string ) => true | string;
}

export interface TuiSelectOptions<TValue extends string = string> {
	readonly label: string;
	readonly options: readonly TuiSelectOption<TValue>[];
	readonly initialValue?: TValue;
	readonly labelColumnWidth?: number;
	readonly gap?: number;
}

export interface TuiMultiSelectOptions<TValue extends string = string> {
	readonly label: string;
	readonly options: readonly TuiSelectOption<TValue>[];
	readonly initialSelected?: readonly TValue[];
	readonly labelColumnWidth?: number;
	readonly gap?: number;
}

export interface TuiConfirmOptions {
	readonly label: string;
	readonly defaultValue?: boolean;
}

export type TuiStepType = "select" | "multiselect" | "text" | "confirm";

export type TuiStep<
	TState extends Record<string, unknown> = Record<string, unknown>,
	TKey extends keyof TState & string = keyof TState & string,
> =
	| {
		readonly key: TKey;
		readonly type: "select";
		readonly label: string | (( state: Partial<TState> ) => string);
		readonly options:
			| readonly TuiSelectOption<string>[]
			| (( state: Partial<TState> ) => readonly TuiSelectOption<string>[]);
		readonly defaultValue?:
			| string
			| (( state: Partial<TState> ) => string | undefined);
		readonly when?: ( state: Partial<TState> ) => boolean;
	}
	| {
		readonly key: TKey;
		readonly type: "multiselect";
		readonly label: string | (( state: Partial<TState> ) => string);
		readonly options:
			| readonly TuiSelectOption<string>[]
			| (( state: Partial<TState> ) => readonly TuiSelectOption<string>[]);
		readonly defaultValue?:
			| readonly string[]
			| (( state: Partial<TState> ) => readonly string[] | undefined);
		readonly when?: ( state: Partial<TState> ) => boolean;
	}
	| {
		readonly key: TKey;
		readonly type: "text";
		readonly label: string | (( state: Partial<TState> ) => string);
		readonly defaultValue?:
			| string
			| (( state: Partial<TState> ) => string | undefined);
		readonly validate?: (
			value: string,
			state: Partial<TState>,
		) => true | string;
		readonly when?: ( state: Partial<TState> ) => boolean;
	}
	| {
		readonly key: TKey;
		readonly type: "confirm";
		readonly label: string | (( state: Partial<TState> ) => string);
		readonly defaultValue?:
			| boolean
			| (( state: Partial<TState> ) => boolean | undefined);
		readonly when?: ( state: Partial<TState> ) => boolean;
	};

export interface TuiFlowOptions<TState extends Record<string, unknown>> {
	readonly steps: readonly TuiStep<TState>[];
	readonly initialState?: Partial<TState>;
}

export interface CommandTuiOptions {
	readonly altScreen?: boolean | (() => boolean);
	readonly echoChoices?: boolean | (() => boolean);
	readonly boolFlagsLabel?: ( lang: string, cmd: string ) => string | undefined;
}

function getTerminalColumns(): number {
	try {
		const cols = Deno.consoleSize?.().columns;
		if ( typeof cols === "number" && cols > 20 ) return cols;
	} catch {
		// fallback
	}
	return 100;
}

function wrapColumn( text: string, width: number ): string[] {
	const clean = text.replace( /\s+/g, " " ).trim();
	if ( !clean ) return [ "" ];
	if ( width <= 8 ) return [ clean ];
	const words = clean.split( " " );
	const lines: string[] = [];
	let line = "";
	for ( const w of words ) {
		if ( !line ) line = w;
		else if ( line.length + 1 + w.length <= width ) line += ` ${w}`;
		else {
			lines.push( line );
			line = w;
		}
	}
	if ( line ) lines.push( line );
	return lines;
}

/** Silnik interaktywnych przepływów TUI powiązany z `CommandRegistry`. */
export class CommandTui<
	TEnum extends Record<string, string>,
	TLang extends string,
> {
	private readonly encoder = new TextEncoder();
	private readonly flows = new Map<
		EnumValue<TEnum>,
		readonly TuiStep<Record<string, unknown>>[]
	>();
	private readonly altScreenOpt: boolean | (() => boolean);
	private readonly echoChoicesOpt: boolean | (() => boolean);
	private readonly boolFlagsLabelOpt?: (
		lang: TLang,
		cmd: EnumValue<TEnum>,
	) => string | undefined;

	constructor(
		public readonly registry: CommandRegistry<TEnum, TLang>,
		private readonly fallbackLang: TLang,
		opts: CommandTuiOptions = {},
	) {
		this.altScreenOpt = opts.altScreen ?? false;
		this.echoChoicesOpt = opts.echoChoices ?? true;
		if ( opts.boolFlagsLabel ) {
			this.boolFlagsLabelOpt = ( lang, cmd ) => opts.boolFlagsLabel!( lang, cmd );
		}
	}

	private get altScreen(): boolean {
		return typeof this.altScreenOpt === "function" ? this.altScreenOpt() : this.altScreenOpt;
	}

	private get echoChoices(): boolean {
		return typeof this.echoChoicesOpt === "function" ? this.echoChoicesOpt() : this.echoChoicesOpt;
	}

	registerFlows(
		flows: Partial<
			Record<EnumValue<TEnum>, readonly TuiStep<Record<string, unknown>>[]>
		>,
	): this {
		for ( const key of Object.keys( flows ) as Array<EnumValue<TEnum>> ) {
			const steps = flows[key];
			if ( Array.isArray( steps ) ) this.flows.set( key, steps );
		}
		return this;
	}

	getFlow(
		cmd: EnumValue<TEnum>,
	): readonly TuiStep<Record<string, unknown>>[] | undefined {
		return this.flows.get( cmd );
	}

	private resolveLang( state: Partial<Record<string, unknown>> ): TLang {
		return (
			typeof state.lang === "string" ? state.lang : this.fallbackLang
		) as TLang;
	}

	private buildTableLines(
		header: string,
		options: readonly TuiSelectOption<string>[],
		cursor: number,
		opts: {
			multi?: boolean;
			selected?: ReadonlySet<number>;
			labelColumnWidth?: number;
			gap?: number;
		},
	): string[] {
		const cols = getTerminalColumns();
		const gap = opts.gap ?? 3;
		const prefixWidth = opts.multi ? 6 : 2;
		const maxLabelLen = options.reduce(
			( m, o ) => Math.max( m, o.label.length ),
			0,
		);
		const colWidth = Math.min(
			opts.labelColumnWidth ?? Math.max( maxLabelLen, 8 ),
			Math.max( 12, Math.floor( cols * 0.35 ) ),
		);
		const descStart = prefixWidth + colWidth + gap;
		const descWidth = Math.max( 16, cols - descStart );
		const lines: string[] = [ wrapColumn( header, cols ).join( " " ) ];

		for ( let i = 0; i < options.length; i++ ) {
			const opt = options[i];
			if ( !opt ) continue;
			const ptr = i === cursor ? ">" : " ";
			const marker = opts.multi ? `${ptr} ${opts.selected?.has( i ) ? "[x]" : "[ ]"} ` : `${ptr} `;
			const hintLines = opt.hint ? wrapColumn( opt.hint, descWidth ) : [ "" ];
			lines.push(
				`${marker}${opt.label.padEnd( colWidth )}${" ".repeat( gap )}${hintLines[0] ?? ""}`,
			);
			for ( let h = 1; h < hintLines.length; h++ ) lines.push( `${" ".repeat( descStart )}${hintLines[h]}` );
		}
		return lines;
	}

	private async runRawMenu<TValue extends string>( opts: {
		label: string;
		helpHint: string;
		options: readonly TuiSelectOption<TValue>[];
		initialCursor: number;
		multi: boolean;
		selected?: Set<number>;
		labelColumnWidth?: number;
		gap?: number;
	} ): Promise<number> {
		let cursor = opts.initialCursor;
		const useAlt = this.altScreen;
		const enterSeq = this.encoder.encode(
			useAlt ? "\x1b[?1049h\x1b[?25l" : "\x1b[?25l",
		);
		const leaveSeq = this.encoder.encode(
			useAlt ? "\x1b[?25h\x1b[?1049l" : "\x1b[?25h",
		);

		const render = ( firstTime: boolean ) => {
			const lines = this.buildTableLines(
				`${opts.label} (${opts.helpHint})`,
				opts.options,
				cursor,
				{
					multi: opts.multi,
					...( opts.selected !== undefined ? { selected: opts.selected } : {} ),
					...( opts.labelColumnWidth !== undefined ? { labelColumnWidth: opts.labelColumnWidth } : {} ),
					...( opts.gap !== undefined ? { gap: opts.gap } : {} ),
				},
			);
			const prefix = useAlt ? "\x1b[H\x1b[J" : firstTime ? "" : `\x1b[${lines.length}A`;
			const body = lines.map( ( l ) => ( useAlt ? l : `\x1b[2K${l}` ) );
			Deno.stdout.writeSync(
				this.encoder.encode( `${prefix}${body.join( "\r\n" )}\r\n` ),
			);
		};

		Deno.stdin.setRaw( true );
		Deno.stdout.writeSync( enterSeq );
		const buf = new Uint8Array( 8 );

		try {
			render( true );
			while ( true ) {
				const n = await Deno.stdin.read( buf );
				if ( n === null || n === 0 ) break;
				const b0 = buf[0];
				if ( b0 === 3 ) {
					Deno.stdout.writeSync( leaveSeq );
					Deno.stdin.setRaw( false );
					Deno.exit( 130 );
				}
				if ( b0 === 13 || b0 === 10 ) break;
				if ( opts.multi && b0 === 32 && opts.selected ) {
					if ( opts.selected.has( cursor ) ) opts.selected.delete( cursor );
					else opts.selected.add( cursor );
					render( false );
				}
				if ( n >= 3 && b0 === 27 && buf[1] === 91 ) {
					if ( buf[2] === 65 ) {
						cursor = ( cursor - 1 + opts.options.length ) % opts.options.length;
						render( false );
					} else if ( buf[2] === 66 ) {
						cursor = ( cursor + 1 ) % opts.options.length;
						render( false );
					}
				}
			}
		} finally {
			Deno.stdout.writeSync( leaveSeq );
			Deno.stdin.setRaw( false );
		}
		return cursor;
	}

	async select<TValue extends string>(
		opts: TuiSelectOptions<TValue>,
	): Promise<TValue> {
		if ( opts.options.length === 0 ) throw new Error( `Tui select "${opts.label}" has no options.` );
		const idx = opts.options.findIndex( ( o ) => o.value === opts.initialValue );
		const cursor = await this.runRawMenu( {
			label: opts.label,
			helpHint: "↑/↓, Enter",
			options: opts.options,
			initialCursor: idx >= 0 ? idx : 0,
			multi: false,
			...( opts.labelColumnWidth !== undefined ? { labelColumnWidth: opts.labelColumnWidth } : {} ),
			...( opts.gap !== undefined ? { gap: opts.gap } : {} ),
		} );
		const chosen = opts.options[cursor];
		if ( !chosen ) throw new Error( `Tui select "${opts.label}" invalid cursor ${cursor}.` );
		if ( this.echoChoices && !this.altScreen ) console.log( `${opts.label}: ${chosen.label}` );
		return chosen.value;
	}

	async multiSelect<TValue extends string>(
		opts: TuiMultiSelectOptions<TValue>,
	): Promise<TValue[]> {
		const initialSet = new Set( opts.initialSelected ?? [] );
		const selected = new Set<number>();
		opts.options.forEach( ( opt, idx ) => {
			if ( initialSet.has( opt.value ) ) selected.add( idx );
		} );
		await this.runRawMenu( {
			label: opts.label,
			helpHint: "↑/↓, Space, Enter",
			options: opts.options,
			initialCursor: 0,
			multi: true,
			selected,
			...( opts.labelColumnWidth !== undefined ? { labelColumnWidth: opts.labelColumnWidth } : {} ),
			...( opts.gap !== undefined ? { gap: opts.gap } : {} ),
		} );
		const picked = opts.options
			.filter( ( _, i ) => selected.has( i ) )
			.map( ( o ) => o.value );
		if ( this.echoChoices && !this.altScreen ) console.log( `${opts.label}: [${picked.join( ", " )}]` );
		return picked;
	}

	text( opts: TuiTextOptions ): string {
		const def = opts.defaultValue ?? "";
		while ( true ) {
			const raw = prompt( `${opts.label}${def !== "" ? ` [${def}]` : ""}:` );
			const trimmed = ( raw ?? "" ).trim();
			const value = trimmed !== "" ? trimmed : def;
			if ( !opts.validate ) return value;
			const res = opts.validate( value );
			if ( res === true ) return value;
			console.error( `  ! ${res}` );
		}
	}

	confirm( opts: TuiConfirmOptions ): boolean {
		const def = opts.defaultValue ?? false;
		const raw = ( prompt( `${opts.label} [${def ? "Y/n" : "y/N"}]:` ) ?? "" )
			.trim()
			.toLowerCase();
		if ( raw === "" ) return def;
		if ( raw === "y" || raw === "yes" || raw === "t" || raw === "tak" ) return true;
		if ( raw === "n" || raw === "no" || raw === "nie" ) return false;
		return def;
	}

	async runFlow<TState extends Record<string, unknown>>(
		opts: TuiFlowOptions<TState>,
	): Promise<TState> {
		const state: Record<string, unknown> = { ...( opts.initialState ?? {} ) };
		for ( const step of opts.steps ) {
			if ( step.when && !step.when( state as Partial<TState> ) ) continue;
			const label = typeof step.label === "function" ? step.label( state as Partial<TState> ) : step.label;
			const def = typeof step.defaultValue === "function" ? step.defaultValue( state as Partial<TState> ) : step.defaultValue;

			if ( step.type === "select" ) {
				const options = typeof step.options === "function" ? step.options( state as Partial<TState> ) : step.options;
				const initialValue = ( typeof def === "string" ? def : undefined )
					?? ( typeof state[step.key] === "string" ? ( state[step.key] as string ) : undefined );
				state[step.key] = await this.select( {
					label,
					options,
					...( initialValue !== undefined ? { initialValue } : {} ),
				} );
			} else if ( step.type === "multiselect" ) {
				const options = typeof step.options === "function" ? step.options( state as Partial<TState> ) : step.options;
				const initialSelected = Array.isArray( def ) ? def : Array.isArray( state[step.key] ) ? ( state[step.key] as string[] ) : undefined;
				state[step.key] = await this.multiSelect( {
					label,
					options,
					...( initialSelected !== undefined ? { initialSelected } : {} ),
				} );
			} else if ( step.type === "confirm" ) {
				state[step.key] = this.confirm( {
					label,
					defaultValue: typeof def === "boolean" ? def : Boolean( state[step.key] ),
				} );
			} else {
				state[step.key] = this.text( {
					label,
					defaultValue: typeof def === "string" ? def : String( state[step.key] ?? "" ),
					...( step.validate
						? {
							validate: ( v: string ) => step.validate!( v, state as Partial<TState> ),
						}
						: {} ),
				} );
			}
		}
		return state as TState;
	}

	subcommandSelectStep(
		cmd: EnumValue<TEnum>,
		key = "subcommand",
	): TuiStep<Record<string, unknown>> | undefined {
		const spec = this.registry.getSpec( cmd );
		const subEntries = extractSubEntries( spec?.subcommands );
		if ( !spec || subEntries.length === 0 ) return undefined;
		const includeBase = subEntries.length === 1 && !isRequired( subEntries[0]?.[1] );
		return {
			key,
			type: "select",
			label: ( state ) =>
				this.registry.getSpec( cmd )?.syntax?.( this.resolveLang( state ) )
					?? `${cmd}`,
			options: ( state ) => {
				const lang = this.resolveLang( state );
				const subOptions = subEntries.map( ( [ subKey, sub ] ) => ( {
					label: sub.syntax ? sub.syntax( lang ) : subKey,
					value: subKey,
					hint: sub.describe( lang ),
				} ) );
				return includeBase
					? [
						{
							label: `${cmd}`,
							value: `${cmd}`,
							hint: spec.describe( lang ),
						},
						...subOptions,
					]
					: subOptions;
			},
		};
	}

	valueSteps(
		cmd: EnumValue<TEnum>,
		subKey?: string,
		onlyKeys?: readonly string[],
	): TuiStep<Record<string, unknown>>[] {
		const spec = this.registry.getSpec( cmd );
		if ( !spec ) return [];
		const steps: TuiStep<Record<string, unknown>>[] = [];
		const subEntries = extractSubEntries( spec.subcommands );
		const singleSub = subEntries.length === 1;
		const subSpec = subKey ? subEntries.find( ( [ k ] ) => k === subKey )?.[1] : subEntries[0]?.[1];
		const matchesSub = ( state: Partial<Record<string, unknown>> ) =>
			!subKey
			|| ( singleSub && state.subcommand === undefined )
			|| state.subcommand === subKey;

		if ( subSpec?.acceptsValue ) {
			steps.push( {
				key: "target",
				type: "text",
				when: matchesSub,
				label: ( state ) => {
					const lang = this.resolveLang( state );
					const title = subSpec.syntax ? subSpec.syntax( lang ) : ( subKey ?? subEntries[0]?.[0] ?? `${cmd}` );
					return `${title} — ${subSpec.describe( lang )}`;
				},
				defaultValue: typeof subSpec.value?.defaultValue === "string" ? subSpec.value.defaultValue : "",
				validate: ( val, state ) => {
					if (
						( subSpec.required
							|| subSpec.value?.required
							|| ( subKey !== undefined && state.subcommand === subKey ) )
						&& val.trim() === ""
					) return "Required";
					if (
						subSpec.value?.allowedValues
						&& val !== ""
						&& !subSpec.value.allowedValues.includes( val )
					) return `Allowed: ${subSpec.value.allowedValues.join( ", " )}`;
					if (
						subSpec.value?.pattern
						&& val !== ""
						&& !subSpec.value.pattern.test( val )
					) return `Invalid format: ${subSpec.value.pattern}`;
					return true;
				},
			} );
		}

		const flagEntries = [
			...extractFlagEntries( spec.flags ),
			...extractFlagEntries( subSpec?.flags ),
		].filter(
			( [ k ] ) => !onlyKeys || onlyKeys.length === 0 || onlyKeys.includes( k ),
		);
		for ( const [ flagKey, flagSpec ] of flagEntries ) {
			if ( flagSpec.value !== undefined || flagSpec.takesValue ) {
				steps.push( {
					key: flagKey,
					type: "text",
					when: matchesSub,
					label: ( state ) => `${flagKey} — ${flagSpec.describe( this.resolveLang( state ) )}`,
					defaultValue: typeof flagSpec.value?.defaultValue === "string" ? flagSpec.value.defaultValue : "",
					validate: ( val ) => {
						if (
							flagSpec.value?.allowedValues
							&& val !== ""
							&& !flagSpec.value.allowedValues.includes( val )
						) return `Allowed: ${flagSpec.value.allowedValues.join( ", " )}`;
						if (
							flagSpec.value?.pattern
							&& val !== ""
							&& !flagSpec.value.pattern.test( val )
						) return `Invalid format: ${flagSpec.value.pattern}`;
						return true;
					},
				} );
			}
		}
		return steps;
	}

	boolFlagsStep(
		cmd: EnumValue<TEnum>,
		key = "flags",
		subKey?: string,
		onlyKeys?: readonly string[],
		when?: ( state: Partial<Record<string, unknown>> ) => boolean,
	): TuiStep<Record<string, unknown>> | undefined {
		const spec = this.registry.getSpec( cmd );
		if ( !spec ) return undefined;
		const subEntries = extractSubEntries( spec.subcommands );
		const singleSub = subEntries.length === 1;
		const subSpec = subKey ? subEntries.find( ( [ k ] ) => k === subKey )?.[1] : subEntries[0]?.[1];
		const flagEntries = [
			...extractFlagEntries( spec.flags ),
			...extractFlagEntries( subSpec?.flags ),
		].filter(
			( [ k ] ) => !onlyKeys || onlyKeys.length === 0 || onlyKeys.includes( k ),
		);
		const boolFlags = flagEntries.filter(
			( [ , f ] ) => f.value === undefined && !f.takesValue,
		);
		if ( boolFlags.length === 0 ) return undefined;

		return {
			key,
			type: "multiselect",
			when: when
				?? ( ( state ) =>
					!subKey
					|| ( singleSub && state.subcommand === undefined )
					|| state.subcommand === subKey ),
			label: ( state ) => {
				const lang = this.resolveLang( state );
				return this.boolFlagsLabelOpt?.( lang, cmd ) ?? `${cmd} — flags`;
			},
			options: ( state ) => {
				const lang = this.resolveLang( state );
				return boolFlags.map( ( [ flagKey, flagSpec ] ) => ( {
					label: flagKey,
					value: flagKey,
					hint: `${flagSpec.describe( lang )} [onPresent=${flagSpec.onPresent ?? true}, default=${flagSpec.defaultValue ?? false}]`,
				} ) );
			},
			defaultValue: boolFlags
				.filter( ( [ , f ] ) => ( f.onPresent ?? true ) === ( f.defaultValue ?? false ) )
				.map( ( [ k ] ) => k ),
		};
	}

	selectCommand(
		label: string,
		lang: TLang,
		initialValue?: EnumValue<TEnum>,
	): Promise<EnumValue<TEnum>> {
		const options: TuiSelectOption<EnumValue<TEnum>>[] = this.registry
			.getCommands()
			.map( ( cmd ) => {
				const spec = this.registry.getSpec( cmd );
				return {
					label: spec?.syntax ? spec.syntax( lang ) : cmd,
					value: cmd,
					...( spec !== undefined ? { hint: spec.describe( lang ) } : {} ),
				};
			} );
		return this.select( {
			label,
			options,
			...( initialValue !== undefined ? { initialValue } : {} ),
		} );
	}

	renderHelp( lang: TLang ): string {
		return this.registry.render( lang );
	}
}
