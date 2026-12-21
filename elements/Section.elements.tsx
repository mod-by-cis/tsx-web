// @project-metadata
// Path: elements/Section.elements.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */
/**
 * Element Section: nagłówek z kotwicą razem z treścią w wybranym kontenerze (`<section>`, `<article>`, `<div>`, …).
 *
 * ```tsx
 * import { Section } from "@cis/tsx-web/elements/section";
 *
 * <Section prefix="1" title="Wzory">…</Section>
 * <Section as="article" title="Notatka">…</Section>
 * <Section titleLevel="h1" title="Strona działa" />   ← bez treści: sam nagłówek w <header>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nagłówki-Title | Nagłówki Title} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Headings-Title | Headings Title} (EN)
 *
 * @module
 */
import { cx } from "../core/page/class-names.ts";
import { Fragment, h } from "../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../core/preact/types.ts";
import { Anchors, slug, textOf, uniqueId } from "../core/routes/anchors.ts";

/** Dozwolone znaczniki kontenera `Section`. */
export type SectionTag = "section" | "article" | "aside" | "main" | "nav" | "div";

/** Długość CSS w dozwolonej jednostce, np. "1.5rem", "24px", "2em". */
export type SectionTitleSize = `${number}${"rem" | "em" | "px"}`;

/** Poziom nagłówka; taki znacznik powstaje na stronie. */
export type SectionTitleLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

/** Właściwości `Section`. */
export interface SectionProps {
	/** Tekst nagłówka. */
	title: ComponentChildren;
	/** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
	prefix?: string | undefined;
	/** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
	titleSize?: SectionTitleSize | undefined;
	/** Poziom nagłówka. Domyślnie "h2". */
	titleLevel?: SectionTitleLevel | undefined;
	/** Dodatkowe klasy oznaczenia (prefix). */
	prefixClass?: string | undefined;
	/** Dodatkowe klasy tytułu. */
	titleClass?: string | undefined;
	/**
	 * Id kotwicy (link …#id). Domyślnie z prefiksu i tekstu, np. "1.0-lektura-o-dot-gener";
	 * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
	 */
	id?: string | undefined;
	/** Obecność włącza link kotwicy „#” (`<a class="title-kotwica">`) prowadzący do tego nagłówka. Bez niej linku nie ma. Domyślnie `false`. */
	titleBind?: boolean | undefined;
	/** Treść pod nagłówkiem. Bez treści `Section` daje sam nagłówek w `<header>`, bez kontenera. */
	children?: ComponentChildren | undefined;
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

/** Właściwości samego nagłówka. */
type HeadingProps = Pick<SectionProps, "title" | "prefix" | "titleSize" | "titleLevel" | "prefixClass" | "titleClass" | "id" | "titleBind">;

/**
 * Nagłówek `<h1>`–`<h6>` z opcjonalnym oznaczeniem i kotwicą (#id), jak w markdown:
 * z `titleBind` po najechaniu pojawia się „#”, który prowadzi dokładnie do tego nagłówka (style: Section.elements.css).
 */
function Heading(
	{ title, prefix, titleSize, titleLevel: Tag = "h2", prefixClass, titleClass, id, titleBind = false }: HeadingProps,
): VNode {
	const { Consumer } = Anchors();
	const text = textOf( title );
	const label = `Link do sekcji: ${prefix ? `${prefix} ` : ""}${text}`;
	return (
		<Consumer>
			{( used: Set<string> | null ) => {
				const anchor = uniqueId( used, id ?? slug( prefix ? `${prefix} ${text}` : text ) );
				return (
					<Tag id={anchor} class={cx( "title", titleClass )} style={titleSize ? { fontSize: titleSize } : undefined}>
						{titleBind && <a class="title-kotwica" href={`#${anchor}`} aria-label={label}>#</a>}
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

/** Nagłówek z kotwicą i treścią w wybranym kontenerze (domyślnie `<section>`); bez treści sam nagłówek w `<header>`. */
export function Section( props: SectionProps ): VNode {
	const {
		children,
		as: Tag = "section",
		class: containerClass,
		contentClass,
		collapsible = false,
		collapsed = false,
		...headingProps
	} = props;

	if ( children === undefined ) {
		return (
			<header>
				<Heading {...headingProps} />
			</header>
		);
	}

	const content = (
		<div class={cx( "title-content", `title-${Tag}`, contentClass )}>
			{children}
		</div>
	);

	if ( !collapsible ) {
		return (
			<Tag class={containerClass}>
				<header>
					<Heading {...headingProps} />
				</header>
				{content}
			</Tag>
		);
	}
	return (
		<Tag class={containerClass}>
			<details class="title-zwijana" open={!collapsed}>
				<summary>
					<Heading {...headingProps} />
				</summary>
				{content}
			</details>
		</Tag>
	);
}
