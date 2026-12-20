// cli/cmd/cmd-reg.ts
/**
 * @project-metadata
 * @module cli/cmd/cmd-reg
 * @description Rejestr komend, podkomend, flag oraz generator poradników CLI.
 */

export type EnumValue<TEnum extends Record<string, string>> = TEnum[keyof TEnum];
export type DescribeCallback<TLang extends string> = (lang: TLang) => string;

export type InputKind = "string" | "number" | "path";

export interface ValueMeta {
	readonly kind?: InputKind;
	readonly required?: boolean;
	readonly defaultValue?: string | number | boolean;
	readonly allowedValues?: readonly string[];
	readonly pattern?: RegExp;
}

export interface FlagSpec<TLang extends string> {
	readonly aliases?: readonly string[];
	readonly required?: boolean;
	readonly takesValue?: boolean;
	readonly onPresent?: boolean;
	readonly defaultValue?: boolean;
	readonly value?: ValueMeta;
	readonly valueHint?: string;
	readonly describe: DescribeCallback<NoInfer<TLang>>;
}

export interface EnumBundle<
	TEnum extends Record<string, string>,
	TSpec,
> {
	readonly enum: TEnum;
	readonly specs: Record<EnumValue<TEnum>, TSpec>;
}

export type FlagsInput<TLang extends string> =
	| EnumBundle<Record<string, string>, FlagSpec<TLang>>
	| Record<string, FlagSpec<TLang>>;

export interface SubcommandSpec<TLang extends string> {
	readonly aliases?: readonly string[];
	readonly required?: boolean;
	readonly acceptsValue?: boolean;
	readonly value?: ValueMeta;
	readonly syntax?: DescribeCallback<NoInfer<TLang>>;
	readonly describe: DescribeCallback<NoInfer<TLang>>;
	readonly flags?: FlagsInput<TLang>;
}

export type SubMenuInput<TLang extends string> =
	| EnumBundle<Record<string, string>, SubcommandSpec<TLang>>
	| Record<string, SubcommandSpec<TLang>>;

export interface CommandSpec<TLang extends string> {
	readonly aliases?: readonly string[];
	readonly syntax?: DescribeCallback<NoInfer<TLang>>;
	readonly describe: DescribeCallback<NoInfer<TLang>>;
	readonly flags?: FlagsInput<TLang>;
	readonly subcommands?: SubMenuInput<TLang>;
}

export interface GuideLabels {
	readonly title: string;
	readonly usagePrefix: string;
	readonly usagePattern: string;
	readonly globalFlagsHeading: string;
	readonly commandsHeading: string;
	readonly optionsHeading: string;
	readonly subcommandsHeading: string;
	readonly aliasesLabel: string;
	readonly requiredLabel: string;
	readonly globalFlags: ReadonlyArray<{
		readonly flag: string;
		readonly describe: string;
	}>;
}

/** Wyciąga pierwszy placeholder `<...>` z nazwy tokenu. */
export function extractValuePlaceholder(token: string): string | undefined {
	const match = token.match(/<[^>]+>/);
	return match ? match[0] : undefined;
}

/** Określa, czy flaga lub wpis przyjmuje wartość. */
export function flagTakesValue(
	token: string,
	spec?: { readonly takesValue?: boolean; readonly value?: ValueMeta },
): boolean {
	if (spec?.takesValue !== undefined) return spec.takesValue;
	if (spec?.value !== undefined) return true;
	return extractValuePlaceholder(token) !== undefined;
}

/** Sprawdza, czy specyfikacja wymaga podania wartości. */
export function isRequired(spec?: {
	readonly required?: boolean;
	readonly value?: ValueMeta;
}): boolean {
	return Boolean(spec?.required || spec?.value?.required);
}

/** Zwraca wartość logiczną flagi przy jej obecności. */
export function resolveBooleanFlag<TLang extends string>(
	spec?: FlagSpec<TLang>,
): boolean {
	return spec?.onPresent ?? true;
}

/** Wylicza stan flagi na podstawie obecności oraz wartości domyślnej. */
export function resolveFlagState<TLang extends string>(
	spec: FlagSpec<TLang> | undefined,
	present: boolean,
): boolean {
	const onPresent = spec?.onPresent ?? true;
	if (present) return onPresent;
	return spec?.defaultValue ?? !onPresent;
}

/** Sprawdza, czy wejście jest paczką `EnumBundle`. */
export function isEnumBundle<TSpec>(
	input: unknown,
): input is EnumBundle<Record<string, string>, TSpec> {
	return (
		typeof input === "object" &&
		input !== null &&
		"enum" in input &&
		"specs" in input
	);
}

/** Wyodrębnia wpisy podkomend z paczki lub słownika. */
export function extractSubEntries<TLang extends string>(
	input: SubMenuInput<TLang> | undefined,
): Array<[string, SubcommandSpec<TLang>]> {
	if (!input) return [];
	if (isEnumBundle<SubcommandSpec<TLang>>(input)) {
		const entries: Array<[string, SubcommandSpec<TLang>]> = [];
		for (const key of Object.values(input.enum) as string[]) {
			const spec = input.specs[key];
			if (spec) entries.push([key, spec]);
		}
		return entries;
	}
	return Object.entries(input);
}

/** Wyodrębnia wpisy flag z paczki lub słownika. */
export function extractFlagEntries<TLang extends string>(
	input: FlagsInput<TLang> | undefined,
): Array<[string, FlagSpec<TLang>]> {
	if (!input) return [];
	if (isEnumBundle<FlagSpec<TLang>>(input)) {
		const entries: Array<[string, FlagSpec<TLang>]> = [];
		for (const key of Object.values(input.enum) as string[]) {
			const spec = input.specs[key];
			if (spec) entries.push([key, spec]);
		}
		return entries;
	}
	return Object.entries(input);
}

export interface HelpTableOptions {
	readonly indent?: string;
	readonly gap?: number;
	readonly maxColumnWidth?: number;
	readonly maxLineWidth?: number;
	readonly aliasSeparator?: string;
}

/** Przechowuje definicje komend i renderuje pomoc tekstową. */
export class CommandRegistry<
	TEnum extends Record<string, string>,
	TLang extends string,
> {
	private readonly commands: readonly EnumValue<TEnum>[];
	private readonly specs = new Map<EnumValue<TEnum>, CommandSpec<TLang>>();
	private readonly rootFlags: Array<[string, FlagSpec<TLang>]> = [];
	private guideLabels?: Record<TLang, GuideLabels>;

	constructor(
		cmdEnum: TEnum,
		private readonly langs: readonly TLang[],
	) {
		this.commands = Object.values(cmdEnum) as EnumValue<TEnum>[];
	}

	/** Rejestruje etykiety poradnika dla każdego języka. */
	registerGuideLabels(labels: Record<TLang, GuideLabels>): this {
		this.guideLabels = labels;
		return this;
	}

	/** Zwraca listę zarejestrowanych komend. */
	getCommands(): readonly EnumValue<TEnum>[] {
		return this.commands;
	}

	/** Zwraca specyfikację wskazanej komendy. */
	getSpec(cmd: EnumValue<TEnum>): CommandSpec<TLang> | undefined {
		return this.specs.get(cmd);
	}

	/** Rejestruje flagi główne CLI. */
	registerRootFlags<TRootEnum extends Record<string, string>>(
		bundle: EnumBundle<TRootEnum, FlagSpec<TLang>>,
	): this {
		const keys = Object.values(bundle.enum) as EnumValue<TRootEnum>[];
		for (const key of keys) {
			this.rootFlags.push([key, bundle.specs[key]]);
		}
		return this;
	}

	/** Zwraca zarejestrowane flagi główne. */
	getRootFlags(): ReadonlyArray<readonly [string, FlagSpec<TLang>]> {
		return this.rootFlags;
	}

	/** Rejestruje wszystkie komendy. */
	register(specs: Record<EnumValue<TEnum>, CommandSpec<TLang>>): this {
		for (const cmd of this.commands) {
			this.specs.set(cmd, specs[cmd]);
		}
		return this;
	}

	/** Rozwiązuje nazwę komendy lub jej alias. */
	resolve(input: string): EnumValue<TEnum> | undefined {
		for (const cmd of this.commands) {
			if (cmd === input) return cmd;
			const aliases = this.specs.get(cmd)?.aliases;
			if (aliases?.includes(input)) return cmd;
		}
		return undefined;
	}

	private formatMeta(
		spec: {
			readonly required?: boolean;
			readonly onPresent?: boolean;
			readonly defaultValue?: boolean;
			readonly value?: ValueMeta;
		},
		labels?: GuideLabels,
	): string {
		const parts: string[] = [];
		if (isRequired(spec)) parts.push(labels?.requiredLabel ?? "required");
		if (spec.onPresent !== undefined) parts.push(`onPresent=${spec.onPresent}`);
		if (spec.defaultValue !== undefined) parts.push(`default=${spec.defaultValue}`);
		if (spec.value?.kind) parts.push(`kind=${spec.value.kind}`);
		if (spec.value?.defaultValue !== undefined) {
			parts.push(`default=${String(spec.value.defaultValue)}`);
		}
		if (spec.value?.allowedValues?.length) {
			const allowed = spec.value.allowedValues;
			parts.push(
				allowed.length <= 16
					? `allowed=[${allowed.join(", ")}]`
					: `allowed=(${allowed.length})`,
			);
		}
		if (spec.value?.pattern) {
			parts.push(`pattern=${spec.value.pattern.toString()}`);
		}
		return parts.length > 0 ? ` (${parts.join(", ")})` : "";
	}

	/** Renderuje szczegółowy poradnik pojedynczej komendy. */
	renderCommandGuide(cmd: EnumValue<TEnum>, lang: TLang): string {
		const spec = this.specs.get(cmd);
		if (!spec) return `${cmd}`;

		const labels = this.guideLabels?.[lang];
		const header = spec.syntax ? spec.syntax(lang) : cmd;
		const aliases = spec.aliases?.length
			? ` (${labels?.aliasesLabel ?? "aliases"}: ${spec.aliases.join(", ")})`
			: "";

		const lines: string[] = [
			`${header}${aliases}`,
			`  ${spec.describe(lang)}`,
		];

		const flags = extractFlagEntries(spec.flags);
		if (flags.length > 0) {
			lines.push(`  ${labels?.optionsHeading ?? "Options"}:`);
			for (const [key, fSpec] of flags) {
				lines.push(
					`    ${key}${this.formatMeta(fSpec, labels)} — ${fSpec.describe(lang)}`,
				);
			}
		}

		const subs = extractSubEntries(spec.subcommands);
		if (subs.length > 0) {
			lines.push(`  ${labels?.subcommandsHeading ?? "Subcommands"}:`);
			for (const [subKey, subSpec] of subs) {
				const subHeader = subSpec.syntax ? subSpec.syntax(lang) : subKey;
				lines.push(
					`    ${subHeader}${this.formatMeta(subSpec, labels)} — ${subSpec.describe(lang)}`,
				);
				const subFlags = extractFlagEntries(subSpec.flags);
				for (const [fKey, fSpec] of subFlags) {
					lines.push(
						`      ${fKey}${this.formatMeta(fSpec, labels)} — ${fSpec.describe(lang)}`,
					);
				}
			}
		}

		return lines.join("\n");
	}

	/** Renderuje pełny poradnik CLI. */
	renderGuide(lang: TLang): string {
		const labels = this.guideLabels?.[lang];
		const lines: string[] = [];

		if (labels) {
			lines.push(labels.title);
			lines.push(`${labels.usagePrefix}: ${labels.usagePattern}`);
			lines.push("");
			lines.push(`${labels.globalFlagsHeading}:`);
			const maxFlagLen = Math.max(
				...labels.globalFlags.map((g) => g.flag.length),
				0,
			);
			for (const g of labels.globalFlags) {
				lines.push(`  ${g.flag.padEnd(maxFlagLen + 4)}${g.describe}`);
			}
			lines.push("");
			lines.push(`${labels.commandsHeading}:`);
		}

		for (const cmd of this.commands) {
			lines.push(this.renderCommandGuide(cmd, lang));
			lines.push("");
		}

		return lines.join("\n").trimEnd();
	}

	/** Renderuje skróconą tabelę komend z zawijaniem kolumn. */
	render(lang: TLang, opts: HelpTableOptions = {}): string {
		const indent = opts.indent ?? "  ";
		const gap = opts.gap ?? 3;
		const maxCol = opts.maxColumnWidth ?? 34;
		const maxLine = opts.maxLineWidth ?? 80;
		const sep = opts.aliasSeparator ?? ", ";

		const rows = this.commands.map((cmd) => {
			const spec = this.specs.get(cmd);
			const aliases = spec?.aliases ?? [];
			const label = aliases.length > 0 ? `${cmd}${sep}${aliases.join(sep)}` : cmd;
			const desc = spec ? spec.describe(lang) : "";
			return { label, desc };
		});

		const longest = Math.max(...rows.map((r) => r.label.length), 0);
		const colWidth = Math.min(longest, maxCol);
		const descIndent = " ".repeat(indent.length + colWidth + gap);
		const descWidth = Math.max(16, maxLine - descIndent.length);

		return rows
			.map(({ label, desc }) => {
				const [first = "", ...rest] = wrapText(desc, descWidth);
				const head =
					label.length <= colWidth
						? `${indent}${label.padEnd(colWidth)}${" ".repeat(gap)}${first}`
						: `${indent}${label}\n${descIndent}${first}`;

				if (rest.length === 0) return head;
				return [head, ...rest.map((line) => `${descIndent}${line}`)].join("\n");
			})
			.join("\n");
	}
}

function wrapText(text: string, width: number): string[] {
	const words = text.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return [""];

	const lines: string[] = [];
	let current = "";

	for (const word of words) {
		if (current.length === 0) {
			current = word;
		} else if (current.length + 1 + word.length <= width) {
			current += ` ${word}`;
		} else {
			lines.push(current);
			current = word;
		}
	}
	if (current.length > 0) lines.push(current);
	return lines;
}
