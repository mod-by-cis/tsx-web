// @project-metadata
// Path: elements/Title.elements.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */

/**
 * Elementy TitleSection i TitleArticle: nagłówek z kotwicą razem z treścią w `<section>` albo `<article>`.
 *
 * ```tsx
 * import { TitleSection } from "@cis/tsx-web/elements/title";
 *
 * <TitleSection title="Wzory" prefix="1">…</TitleSection>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nagłówki-Title | Nagłówki Title} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Headings-Title | Headings Title} (EN)
 *
 * @module
 */
import { cx } from "../core/page/class-names.ts";
import { h } from "../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../core/preact/types.ts";
import { Title, type TitleLevel, type TitleProps, type TitleSize } from "../core/routes/bindtitle.tsx";

/** Nagłówek wspólny dla TitleSection i TitleArticle; pokazuje go Title. */
export interface Heading {
	/** treść pod nagłówkiem */
	children: ComponentChildren;
	/** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
	prefix?: string;
	/** Tekst nagłówka. */
	title: ComponentChildren;
	/** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
	titleSize?: TitleSize;
	/** Poziom nagłówka. Domyślnie "h2". */
	titleLevel?: TitleLevel;
	/** Dodatkowe klasy oznaczenia (prefix). */
	prefixClass?: string;
	/** Dodatkowe klasy tekstu. */
	titleClass?: string;
	/** Id kotwicy (link …#id); domyślnie z prefiksu i tekstu (core/routes/bindtitle.tsx). */
	id?: string;
}

const heading = ( { prefix, title, titleSize, titleLevel, prefixClass, titleClass, id }: Heading ): VNode => {
	const props: TitleProps = { children: title, prefix, size: titleSize, level: titleLevel, prefixClass, textClass: titleClass, id };
	return <Title {...props} />;
};

/** Właściwości `TitleSection`. */
export interface TitleSectionProps extends Heading {
	/** Dodatkowe klasy treści. */
	sectionClass?: string;
	/** Linia tytułu zwija i rozwija treść. Domyślnie false (bez przełącznika). */
	collapsible?: boolean;
	/** Przy collapsible: start zwinięty. Domyślnie false, czyli rozwinięty. */
	collapsed?: boolean;
}

/** Nagłówek z treścią w <section>: rozdział, który ma sens jako część strony. */
export function TitleSection( props: TitleSectionProps ): VNode {
	const { children, sectionClass, collapsible = false, collapsed = false } = props;
	const content = <div class={cx( "title-section", sectionClass )}>{children}</div>;
	if ( !collapsible ) {
		return (
			<section>
				<header>{heading( props )}</header>
				{content}
			</section>
		);
	}
	return (
		<section>
			<details class="title-zwijana" open={!collapsed}>
				<summary>{heading( props )}</summary>
				{content}
			</details>
		</section>
	);
}

/** Właściwości `TitleArticle`. */
export interface TitleArticleProps extends Heading {
	/** Dodatkowe klasy treści. */
	articleClass?: string;
}

/** Nagłówek z treścią w <article>: całość, którą można pokazać osobno. */
export function TitleArticle( props: TitleArticleProps ): VNode {
	return (
		<article>
			<header>{heading( props )}</header>
			<div class={cx( "title-article", props.articleClass )}>{props.children}</div>
		</article>
	);
}
