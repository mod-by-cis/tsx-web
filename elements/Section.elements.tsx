/**
 * @project-metadata
 * @path ./elements/Section.elements.tsx
 * @module elements/Section.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Section: nagłówek z kotwicą (h1–h6 lub span role="heading" dla poziomu 7+) i opcjonalną zwijaną treścią.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */
/**
 * Element Section: nagłówek z kotwicą razem z treścią w wybranym kontenerze (`<section>`, `<article>`, `<div>`, …).
 *
 * ```tsx
 * import { Section } from "@cis/tsx-web/elements/section";
 *
 * <Section titleTag="1" title="Wzory">…</Section>
 * <Section as="article" title="Notatka">…</Section>
 * <Section levelNesting={1} title="Strona działa" />   ← bez treści: sam nagłówek w <header>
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
export type AllowedSectionTag = "section" | "article" | "aside" | "main" | "nav" | "div";

/** Długość CSS w dozwolonej jednostce, np. "1.5rem", "24px", "2em". */
export type SectionTitleSize = `${number}${"rem" | "em" | "px"}`;

type IntRange<End extends number, Acc extends number[] = []> = Acc["length"] extends End ? Acc[number]
	: IntRange<End, [ ...Acc, Acc["length"] ]>;

/** Dozwolony poziom nagłówka (liczby całkowite 1–100): 1–6 → `<h1>`–`<h6>`, 7+ → `<span role="heading" aria-level="…">`. */
export type AllowedLevelNesting = Exclude<IntRange<101>, 0>;

/** Właściwości `Section`. */
export interface SectionProps {
	/** Krótkie oznaczenie przed tekstem, np. "1.1" albo "a1". */
	titleTag?: string | undefined;
	/** (Nagłówek) Tytuł. */
	title: ComponentChildren;
	/** (Nagłówek) Podtytuł. */
	titleSub?: ComponentChildren | undefined;
	/** (Nagłówek) Opis/wyjaśnienie tytułu. */
	titleNote?: string | undefined;
	/** Wielkość czcionki całego nagłówka; oznaczenie skaluje się razem z nim (em). */
	titleSize?: SectionTitleSize | undefined;
	/** Obecność włącza link kotwicy „#” (`<a class="title-kotwica">`) prowadzący do tego nagłówka. Bez niej linku nie ma. Domyślnie `false`. */
	titleBind?: boolean | undefined;
	/** Poziom nagłówka (liczby całkowite 1–100): 1–6 → `<h1>`–`<h6>`, 7+ → `<span role="heading" aria-level="…">`. Domyślnie `2`. */
	levelNesting?: AllowedLevelNesting | undefined;
	/**
	 * Id kotwicy (link …#id). Domyślnie z prefiksu i tekstu, np. "1.0-lektura-o-dot-gener";
	 * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
	 */
	id?: string | undefined;
	/** Znacznik HTML kontenera. Domyślnie `"section"`. */
	as?: AllowedSectionTag | undefined;

	/** Treść pod nagłówkiem. Bez treści `Section` daje sam nagłówek w `<header>`, bez kontenera. */
	children?: ComponentChildren | undefined;
	/** Opcjonalna treść stopki w `<footer>`. */
	footer?: ComponentChildren | undefined;
	/** Linia tytułu zwija i rozwija treść. Domyślnie `false` (bez przełącznika). */
	collapsible?: boolean | undefined;
	/** Przy `collapsible`: start zwinięty. Domyślnie `false`, czyli rozwinięty. */
	collapsed?: boolean | undefined;
	/** czy stopka ma pozostać widoczna po zwinięciu treści. */
	collapseNotFooter?: boolean | undefined;

	/** Dodatkowe klasy oznaczenia (titleTag). */
	classTitleTag?: string | undefined;
	/** Dodatkowe klasy tytułu. */
	classTitle?: string | undefined;
	/** Dodatkowe klasy podtytułu. */
	classTitleSub?: string | undefined;
	/** Dodatkowe klasy wyjaśnienia tytułu. */
	classTitleNote?: string | undefined;
	/** Dodatkowe klasy samego kontenera (`<section>`, `<article>`, `<div>`, …; działa z `children`). */
	classContainer?: string | undefined;
	/** Dodatkowe klasy stopki. */
	classFooter?: string | undefined;
	/** Dodatkowe klasy bloku treści pod nagłówkiem (działa z `children`). */
	class?: string | undefined;
}

/** Właściwości samego nagłówka. */
type HeadingProps = Pick<SectionProps, "title" | "titleTag" | "titleSize" | "levelNesting" | "classTitleTag" | "classTitle" | "id" | "titleBind">;

/**
 * Nagłówek `<h1>`–`<h6>` (poziomy 1–6) albo `<span role="heading" aria-level="…">` (7+) z opcjonalnym oznaczeniem i kotwicą (#id):
 * z `titleBind` po najechaniu pojawia się „#”, który prowadzi dokładnie do tego nagłówka (style: Section.elements.css).
 */
function Heading(
	{ title, titleTag, titleSize, levelNesting = 2, classTitleTag, classTitle, id, titleBind = false }: HeadingProps,
): VNode {
	if ( !Number.isInteger( levelNesting ) || levelNesting < 1 ) {
		throw new RangeError( `Section: levelNesting musi być liczbą całkowitą >= 1 (otrzymano: ${levelNesting}).` );
	}
	const { Consumer } = Anchors();
	const text = textOf( title );
	const label = `Link do sekcji: ${titleTag ? `${titleTag} ` : ""}${text}`;
	const isAriaHeading = levelNesting > 6;
	const Tag = isAriaHeading ? "span" : ( `h${levelNesting}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6" );
	return (
		<Consumer>
			{( used: Set<string> | null ) => {
				const anchor = uniqueId( used, id ?? slug( titleTag ? `${titleTag} ${text}` : text ) );
				return (
					<Tag
						id={anchor}
						class={cx( "title", classTitle )}
						style={titleSize ? { fontSize: titleSize } : undefined}
						role={isAriaHeading ? "heading" : undefined}
						aria-level={isAriaHeading ? levelNesting : undefined}
					>
						{titleBind && <a class="title-kotwica" href={`#${anchor}`} aria-label={label}>#</a>}
						{titleTag && (
							<>
								<span class={cx( "title-titleTag", classTitleTag )}>{titleTag}</span>
								{/* spacja: „1.1 Nazwa” po skopiowaniu i w czytniku ekranu */}
								{" "}
							</>
						)}
						<span class={cx( "title-text", classTitle )}>{title}</span>
					</Tag>
				);
			}}
		</Consumer>
	);
}

/** Nagłówek z kotwicą i treścią w wybranym kontenerze (domyślnie `<section>`); bez treści sam nagłówek bez `<header>` i kontenera. */
export function Section( props: SectionProps ): VNode {
	const {
		children,
		as: Tag = "section",
		classContainer,
		class: contentClass,
		collapsible = false,
		collapsed = false,
		...headingProps
	} = props;

	if ( children === undefined ) {
		return <Heading {...headingProps} />;
	}

	const content = (
		<div class={cx( "title-content", `title-${Tag}`, contentClass )}>
			{children}
		</div>
	);

	if ( !collapsible ) {
		return (
			<Tag class={classContainer}>
				<header>
					<Heading {...headingProps} />
				</header>
				{content}
			</Tag>
		);
	}
	return (
		<Tag class={classContainer}>
			<details class="title-zwijana" open={!collapsed}>
				<summary>
					<Heading {...headingProps} />
				</summary>
				{content}
			</details>
		</Tag>
	);
}
