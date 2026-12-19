// @project-metadata
// Path: elements/Section.elements.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Element Section: nagłówek z kotwicą razem z treścią w wybranym kontenerze (`<section>`, `<article>`, `<div>`, …).
 *
 * ```tsx
 * import { Section } from "@cis/tsx-web/elements/section";
 *
 * <Section prefix="1" title="Wzory">…</Section>
 * <Section as="article" title="Notatka">…</Section>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nagłówki-Title | Nagłówki Title} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Headings-Title | Headings Title} (EN)
 *
 * @module
 */
import { cx } from "../core/page/class-names.ts";
import { h } from "../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../core/preact/types.ts";
import { Title, type TitleProps } from "../core/routes/bindtitle.tsx";

/** Dozwolone znaczniki kontenera `Section`. */
export type SectionTag = "section" | "article" | "aside" | "main" | "nav" | "div";

/** Właściwości `Section` — dziedziczy pełną konfigurację nagłówka po `TitleProps`. */
export interface SectionProps extends TitleProps {
	/** Treść pod nagłówkiem. */
	children: ComponentChildren;
	/** Znacznik HTML kontenera. Domyślnie `"section"`. */
	as?: SectionTag | undefined;
	/** Dodatkowe klasy samego kontenera (`<section>`, `<article>`, `<div>`, …). */
	class?: string | undefined;
	/** Dodatkowe klasy bloku treści pod nagłówkiem. */
	contentClass?: string | undefined;
	/** Linia tytułu zwija i rozwija treść. Domyślnie `false` (bez przełącznika). */
	collapsible?: boolean | undefined;
	/** Przy `collapsible`: start zwinięty. Domyślnie `false`, czyli rozwinięty. */
	collapsed?: boolean | undefined;
}

/** Nagłówek z kotwicą i treścią w wybranym kontenerze (domyślnie `<section>`). */
export function Section( props: SectionProps ): VNode {
	const {
		children,
		as: Tag = "section",
		class: containerClass,
		contentClass,
		collapsible = false,
		collapsed = false,
		...titleProps
	} = props;

	const content = (
		<div class={cx( "title-content", `title-${Tag}`, contentClass )}>
			{children}
		</div>
	);

	if ( !collapsible ) {
		return (
			<Tag class={containerClass}>
				<header>
					<Title {...titleProps} />
				</header>
				{content}
			</Tag>
		);
	}
	return (
		<Tag class={containerClass}>
			<details class="title-zwijana" open={!collapsed}>
				<summary>
					<Title {...titleProps} />
				</summary>
				{content}
			</details>
		</Tag>
	);
}
