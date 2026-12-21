/**
 * @project-metadata
 * @path ./cli/deno-new/cli/core/cmd-dialog.ts
 * @module cli/deno-new/cli/core/cmd-dialog
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Rejestr wielojęzycznych pakietów dialogowych oraz stanu TUI.
 */

import type { GuideLabels } from "./cmd-reg.ts";

export interface SelectOption<TLang extends string> {
	readonly label: string;
	readonly value: TLang;
	readonly hint?: string;
}

export interface DialogBundle<TLang extends string> {
	readonly selectLangLabel: string;
	readonly selectLangOptions: ReadonlyArray<SelectOption<TLang>>;
	readonly selectCommandLabel: string;
	readonly boolFlagsLabel?: string;
	readonly guide: GuideLabels;
}

export interface DialogStateOptions {
	readonly altScreen?: boolean;
	readonly echoChoices?: boolean;
}

/** Zarządza paczkami tekstów CLI/TUI oraz dynamicznym stanem ekranu. */
export class DialogRegistry<TLang extends string> {
	private readonly bundles = new Map<TLang, DialogBundle<TLang>>();
	private altScreen: boolean;
	private echoChoices: boolean;

	constructor(
		private readonly defaultLang: TLang,
		opts: DialogStateOptions = {},
	) {
		this.altScreen = opts.altScreen ?? false;
		this.echoChoices = opts.echoChoices ?? true;
	}

	/** Rejestruje pakiet dialogowy dla pojedynczego języka. */
	register( lang: TLang, bundle: DialogBundle<TLang> ): this {
		this.bundles.set( lang, bundle );
		return this;
	}

	/** Rejestruje pakiety dialogowe dla wszystkich języków naraz. */
	registerAll( bundles: Record<TLang, DialogBundle<TLang>> ): this {
		for (
			const [ lang, bundle ] of Object.entries( bundles ) as Array<
				[ TLang, DialogBundle<TLang> ]
			>
		) {
			this.bundles.set( lang, bundle );
		}
		return this;
	}

	/** Zwraca pakiet dla wskazanego języka lub języka domyślnego. */
	get( lang?: TLang ): DialogBundle<TLang> {
		const target = lang ?? this.defaultLang;
		const bundle = this.bundles.get( target ) ?? this.bundles.get( this.defaultLang );
		if ( !bundle ) {
			throw new Error( `No dialog bundle registered for language "${target}".` );
		}
		return bundle;
	}

	/** Zwraca etykiety poradnika dla wskazanego języka. */
	getGuide( lang?: TLang ): GuideLabels {
		return this.get( lang ).guide;
	}

	/** Zwraca domyślny język rejestru. */
	getDefaultLang(): TLang {
		return this.defaultLang;
	}

	/** Ustawia tryb alternatywnego bufora ekranu. */
	setAltScreen( enabled: boolean ): this {
		this.altScreen = enabled;
		return this;
	}

	/** Zwraca aktualny stan trybu alternatywnego bufora ekranu. */
	getAltScreen(): boolean {
		return this.altScreen;
	}

	/** Ustawia wypisywanie podsumowań wyborów po zatwierdzeniu kroku. */
	setEchoChoices( enabled: boolean ): this {
		this.echoChoices = enabled;
		return this;
	}

	/** Zwraca stan wypisywania podsumowań wyborów. */
	getEchoChoices(): boolean {
		return this.echoChoices;
	}
}
