// @project-metadata
// Path: core/routes/bindtitle.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Nagłówek z kotwicą (`Title`): po najechaniu pokazuje „#”, który prowadzi dokładnie do niego.
 *
 * ```tsx
 * import { Title } from "@cis/tsx-web/routes/bindtitle";
 *
 * <Title prefix="1.1" level="h3">Wzory</Title>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nagłówki-Title | Nagłówki Title} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Headings-Title | Headings Title} (EN)
 *
 * @module
 */
import { cx } from "../page/class-names.ts";
import { Fragment, h } from "../preact/bridge.ts";
import type { ComponentChildren, VNode } from "../preact/types.ts";
import { Anchors, slug, textOf, uniqueId } from "./anchors.ts";

/** Długość CSS w dozwolonej jednostce, np. "1.5rem", "24px", "2em". */
export type TitleSize = `${number}${"rem" | "em" | "px"}`;

/** Poziom nagłówka; taki znacznik powstaje na stronie. */
export type TitleLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Właściwości `Title`. */
export interface TitleProps {
	/** tekst nagłówka */
	title: ComponentChildren;
	/** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
	prefix?: string | undefined;
	/** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
	titleSize?: TitleSize | undefined;
	/** Poziom nagłówka. Domyślnie "h2". */
	titleLevel?: TitleLevel | undefined;
	/** Dodatkowe klasy oznaczenia (prefix). */
	prefixClass?: string | undefined;
	/** Dodatkowe klasy tytułu. */
	titleClass?: string | undefined;
	/**
	 * Id kotwicy (link …#id). Domyślnie z prefiksu i tekstu, np. "1.0-lektura-o-dot-gener";
	 * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
	 */
	id?: string | undefined;
	/** Wyłącza link kotwicy (`<a class="title-kotwica">`). Domyślnie `false`. */
	hrefDisable?: boolean | undefined;
}

/**
 * Nagłówek z opcjonalnym oznaczeniem i kotwicą (#id), jak w markdown:
 * po najechaniu pojawia się „#”, który prowadzi dokładnie do tego nagłówka.
 *
 *   <Title prefix="1.1" level="h3" size="1.25rem">{nazwa}</Title>
 *   <Title id="wzory">Wzory</Title>   → …#wzory
 */
export function Title(
	{ title, prefix, titleSize, titleLevel: Tag = "h2", prefixClass, titleClass, id, hrefDisable = false }: TitleProps,
): VNode {
	const { Consumer } = Anchors();
	const text = textOf( title );
	return (
		<Consumer>
			{( used: Set<string> | null ) => {
				const anchor = uniqueId( used, id ?? slug( prefix ? `${prefix} ${text}` : text ) );
				return (
					<Tag id={anchor} class={cx( "title", titleClass )} style={titleSize ? { fontSize: titleSize } : undefined}>
						{/* link do tego miejsca; widoczny po najechaniu (bindtitle.css: .title-kotwica) */}

						{hrefDisable
							? (
								<span
									class="title-kotwica"
									aria-label={`Link do sekcji: ${prefix ? `${prefix} ` : ""}${text}`}
								>
									#
								</span>
							)
							: (
								<a
									class="title-kotwica"
									href={`#${anchor}`}
									aria-label={`Link do sekcji: ${prefix ? `${prefix} ` : ""}${text}`}
								>
									#
								</a>
							)}
						{
							/* ROZWAŻYĆ ⚠️ w tagu <a> — zatrzymanie propagacji kliknięcia (np. żeby klik w "#" nie zwijał <summary>):
							* onClick={( e: MouseEvent ) => e.stopPropagation()}
							* lub (bez zależności od typów DOM):
							* onClick={( e: { stopPropagation(): void } ) => e.stopPropagation()}
							*/
						}
						{prefix && (
							<>
								<span class={cx( "title-prefix", prefixClass )}>{prefix}</span>
								{/* spacja: „1.1 Nazwa” po skopiowaniu i w czytniku ekranu */}
								{" "}
							</>
						)}
						<span class={cx( "title-text", titleClass )}>{title}</span>
					</Tag>
				);
			}}
		</Consumer>
	);
}
