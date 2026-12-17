// @project-metadata
// Path: core/routes/bindtitle.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

import { cx } from "../page/class-names.ts";
import { Fragment, h } from "../preact/bridge.ts";
import type { ComponentChildren, VNode } from "../preact/types.ts";
import { Kotwice, slug, tekstZ, unikalna } from "./anchors.ts";

/** Długość CSS w dozwolonej jednostce, np. "1.5rem", "24px", "2em". */
export type TitleSize = `${number}${"rem" | "em" | "px"}`;

/** Poziom nagłówka; taki znacznik powstaje na stronie. */
export type TitleLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface TitleProps {
	children: ComponentChildren;
	/** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
	prefix?: string | undefined;
	/** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
	size?: TitleSize | undefined;
	/** Poziom nagłówka. Domyślnie "h2". */
	level?: TitleLevel | undefined;
	/** Dodatkowe klasy oznaczenia (prefix). */
	prefixClass?: string | undefined;
	/** Dodatkowe klasy tekstu. */
	textClass?: string | undefined;
	/**
	 * Id kotwicy (link …#id). Domyślnie z prefiksu i tekstu, np. "1.0-lektura-o-dot-gener";
	 * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
	 */
	id?: string | undefined;
}

/**
 * Nagłówek z opcjonalnym oznaczeniem i kotwicą (#id), jak w markdown:
 * po najechaniu pojawia się „#”, który prowadzi dokładnie do tego nagłówka.
 *
 *   <Title prefix="1.1" level="h3" size="1.25rem">{nazwa}</Title>
 *   <Title id="wzory">Wzory</Title>   → …#wzory
 */
export function Title(
	{ children, prefix, size, level: Tag = "h2", prefixClass, textClass, id }: TitleProps,
): VNode {
	const { Consumer } = Kotwice();
	const tekst = tekstZ( children );
	return (
		<Consumer>
			{( uzyte: Set<string> | null ) => {
				const kotwica = unikalna( uzyte, id ?? slug( prefix ? `${prefix} ${tekst}` : tekst ) );
				return (
					<Tag id={kotwica} class="title" style={size ? { fontSize: size } : undefined}>
						{/* link do tego miejsca; widoczny po najechaniu (bindtitle.css: .title-kotwica) */}
						<a class="title-kotwica" href={`#${kotwica}`} aria-label={`Link do sekcji: ${prefix ? `${prefix} ` : ""}${tekst}`}>#</a>
						{prefix && (
							<>
								<span class={cx( "title-prefix", prefixClass )}>{prefix}</span>
								{/* spacja: „1.1 Nazwa” po skopiowaniu i w czytniku ekranu */}
								{" "}
							</>
						)}
						<span class={cx( "title-text", textClass )}>{children}</span>
					</Tag>
				);
			}}
		</Consumer>
	);
}
