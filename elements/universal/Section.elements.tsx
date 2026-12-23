/**
 * @project-metadata
 * @path ./elements/universal/Section.elements.tsx
 * @module elements/universal/Section.elements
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
 * import { Section } from "@cis/tsx-web/elements/universal/section";
 *
 * <Section titleTag="1" title="Wzory">…</Section>
 * <Section as="article" title="Notatka" footer="Źródło: …">…</Section>
 * <Section levelNesting={1} title="Strona działa" />   ← bez treści: sama grupa nagłówka, bez kontenera
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Nagłówki-Title | Nagłówki Title} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Headings-Title | Headings Title} (EN)
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { STICKY_HEADING_ATTR } from "../../core/page/sticky-headings.ts";
import { Fragment, h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";
import { Anchors, slug, textOf, uniqueId } from "../../core/routes/anchors.ts";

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
	/** Krótkie oznaczenie przed tekstem (kod rozdziału), np. "1.1" albo "a1". */
	titleTag?: string | undefined;
	/** (Nagłówek) Tytuł. */
	title: ComponentChildren;
	/**
	 * (Nagłówek) Podtytuł: wyraźnie mniejszy od tytułu.
	 * Tylko treść w linii (tekst, `<strong>`, `<em>`, `<code>`, `<svg>`, …): trafia do `<p>` w `<hgroup>`,
	 * więc element blokowy (`<div>`, `<ul>`, `<p>`, …) łamie strukturę HTML.
	 */
	titleSub?: ComponentChildren | undefined;
	/** (Nagłówek) Krótkie wyjaśnienie tytułu (sam tekst): wyraźnie mniejsze od podtytułu. */
	titleNote?: string | undefined;
	/** Wielkość całego nagłówka; tag, tytuł, podtytuł i wyjaśnienie skalują się razem z nią (em). Bez niej: domyślny rozmiar poziomu z `theme.css`. */
	titleSize?: SectionTitleSize | undefined;
	/** Obecność włącza link kotwicy „#” (`<a class="el-section-anchor">`) prowadzący do tego nagłówka. Bez niej linku nie ma. Domyślnie `false`. */
	titleBind?: boolean | undefined;
	/** Poziom nagłówka (liczby całkowite 1–100): 1–6 → `<h1>`–`<h6>`, 7+ → `<span role="heading" aria-level="…">`. Domyślnie `2`. */
	levelNesting?: AllowedLevelNesting | undefined;
	/**
	 * Id kotwicy (link …#id). Domyślnie z oznaczenia i tekstu, np. "1.0-lektura-o-dot-gener";
	 * podaj własne, gdy link ma przetrwać zmianę treści nagłówka.
	 */
	id?: string | undefined;
	/** Znacznik HTML kontenera (działa z `children`). Domyślnie `"section"`. */
	as?: AllowedSectionTag | undefined;

	/** Treść pod nagłówkiem. Bez treści (także `null`, `false`, `""`) `Section` daje samą grupę nagłówka: bez kontenera, `<header>` i stopki. */
	children?: ComponentChildren | undefined;
	/** Treść stopki w `<footer>` (działa tylko z `children`: stopka bez treści łamie semantykę). */
	footer?: ComponentChildren | undefined;
	/** Linia nagłówka zwija i rozwija treść (działa z `children`). Domyślnie `false` (bez przełącznika). */
	collapsible?: boolean | undefined;
	/** Przy `collapsible`: start zwinięty. Domyślnie `false`, czyli rozwinięty. */
	collapsed?: boolean | undefined;
	/** Obecność rysuje pionową kreskę przy treści i stopce (także stopce pod `</details>`); działa z `children`. Grubość: `--section-rail-width`. Domyślnie `false`. */
	railGuide?: boolean | undefined;
	/** Kolor kreski `railGuide`: dowolny kolor CSS albo zmienna, np. `"var(--theme-accent)"`. Bez niego `--section-rail-color` z motywu. */
	railColor?: string | undefined;
	/** Przy `collapsible`: stopka zostaje widoczna po zwinięciu treści (stoi pod `</details>`). Domyślnie `false`: chowa się razem z treścią. */
	collapseNotFooter?: boolean | undefined;
	/**
	 * Obecność wyłącza przyklejanie nagłówka tej sekcji przy przewijaniu (włączone globalnie: `StickyHeadings` w ConfigTSXWEB.toml).
	 * Sekcje zagnieżdżone dalej się przyklejają. Działa z `children`. Domyślnie `false`.
	 */
	stickyDisabled?: boolean | undefined;

	/** Dodatkowe klasy całej grupy nagłówka (tag + tytuł + podtytuł + wyjaśnienie). */
	classHeader?: string | undefined;
	/** Dodatkowe klasy oznaczenia (`titleTag`). */
	classTitleTag?: string | undefined;
	/** Dodatkowe klasy samego tekstu tytułu. */
	classTitle?: string | undefined;
	/** Dodatkowe klasy podtytułu. */
	classTitleSub?: string | undefined;
	/** Dodatkowe klasy wyjaśnienia tytułu. */
	classTitleNote?: string | undefined;
	/** Dodatkowe klasy samego kontenera (`<section>`, `<article>`, `<div>`, …; działa z `children`). */
	classContainer?: string | undefined;
	/** Dodatkowe klasy stopki (działa z `children`). */
	classFooter?: string | undefined;
	/** Dodatkowe klasy bloku treści pod nagłówkiem (działa z `children`). */
	class?: string | undefined;
}

/** Właściwości samej grupy nagłówka. */
type HeaderProps = Pick<
	SectionProps,
	| "titleTag"
	| "title"
	| "titleSub"
	| "titleNote"
	| "titleSize"
	| "titleBind"
	| "levelNesting"
	| "id"
	| "classHeader"
	| "classTitleTag"
	| "classTitle"
	| "classTitleSub"
	| "classTitleNote"
>;

/** Czy treść jest niepusta (do `children`, `titleSub` i `footer`): `undefined`, `null`, `false` i `""` znaczą brak. */
const hasContent = ( value: ComponentChildren ): boolean => value !== undefined && value !== null && value !== false && value !== "";

/**
 * Grupa nagłówka: `<hgroup>` z `<h1>`–`<h6>` (poziomy 1–6) albo `<span>` z `<span role="heading" aria-level="…">` (7+).
 * Nagłówek ma oznaczenie i tytuł, a pod nim są podtytuł i wyjaśnienie. Z `titleBind` po najechaniu pojawia się „#”,
 * który prowadzi dokładnie do tego nagłówka. Rozmiar całości ustawia `titleSize` na grupie (style: Section.elements.css).
 */
function Header(
	{
		titleTag,
		title,
		titleSub,
		titleNote,
		titleSize,
		titleBind = false,
		levelNesting = 2,
		id,
		classHeader,
		classTitleTag,
		classTitle,
		classTitleSub,
		classTitleNote,
	}: HeaderProps,
): VNode {
	if ( !Number.isInteger( levelNesting ) || levelNesting < 1 ) {
		throw new RangeError( `Section: levelNesting musi być liczbą całkowitą >= 1 (otrzymano: ${levelNesting}).` );
	}
	const { Consumer } = Anchors();
	const text = textOf( title );
	const label = `Link do sekcji: ${titleTag ? `${titleTag} ` : ""}${text}`;
	const isAriaHeading = levelNesting > 6;
	const HeadingTag = isAriaHeading ? "span" : ( `h${levelNesting}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6" );
	const GroupTag = isAriaHeading ? "span" : "hgroup";
	const LineTag = isAriaHeading ? "span" : "p";
	return (
		<Consumer>
			{( used: Set<string> | null ) => {
				const anchor = uniqueId( used, id ?? slug( titleTag ? `${titleTag} ${text}` : text ) );
				return (
					<GroupTag
						class={cx( "el-section-header", classHeader )}
						data-level={levelNesting}
						style={titleSize ? { fontSize: titleSize } : undefined}
					>
						<HeadingTag
							id={anchor}
							class="el-section-heading"
							role={isAriaHeading ? "heading" : undefined}
							aria-level={isAriaHeading ? levelNesting : undefined}
						>
							{titleBind && <a class="el-section-anchor" href={`#${anchor}`} aria-label={label}>#</a>}
							{titleTag && (
								<>
									<span class={cx( "el-section-title-tag", classTitleTag )}>{titleTag}</span>
									{/* spacja: „1.1 Nazwa” po skopiowaniu i w czytniku ekranu */}
									{" "}
								</>
							)}
							<span class={cx( "el-section-title", classTitle )}>{title}</span>
						</HeadingTag>
						{hasContent( titleSub ) && <LineTag class={cx( "el-section-title-sub", classTitleSub )}>{titleSub}</LineTag>}
						{titleNote && <LineTag class={cx( "el-section-title-note", classTitleNote )}>{titleNote}</LineTag>}
					</GroupTag>
				);
			}}
		</Consumer>
	);
}

/**
 * Nagłówek z kotwicą i treścią w wybranym kontenerze (domyślnie `<section>`).
 * Bez `children` sama grupa nagłówka (bez kontenera, `<header>` i stopki). Z `collapsible` miejsce `<header>` zajmuje `<summary>`.
 */
export function Section( props: SectionProps ): VNode {
	const {
		children,
		footer,
		as: Tag = "section",
		collapsible = false,
		collapsed = false,
		collapseNotFooter = false,
		railGuide = false,
		railColor,
		stickyDisabled = false,
		classContainer,
		classFooter,
		class: contentClass,
		...headerProps
	} = props;

	if ( !hasContent( children ) ) return <Header {...headerProps} />;

	/** kolor kreski railGuide wprost na treści i stopce: nie dziedziczy się do sekcji zagnieżdżonych */
	const railStyle = railGuide && railColor ? `border-inline-start-color: ${railColor}` : undefined;
	/** ten sam kolor dla odgałęzienia przy nagłówku (::before grupy); <header>/<summary> nie zawierają sekcji zagnieżdżonych */
	const railHeaderStyle = railGuide && railColor ? `--section-rail-color: ${railColor}` : undefined;
	/** nagłówek przyklejany przy przewijaniu (gdy StickyHeadings włączone na <html>); skrypt core/page/sticky-headings.ts liczy jego odstęp od góry */
	const sticky = stickyDisabled ? {} : { [STICKY_HEADING_ATTR]: "" };
	const content = <div class={cx( "el-section-content", contentClass )} style={railStyle}>{children}</div>;
	const footerNode = hasContent( footer ) ? <footer class={cx( "el-section-footer", classFooter )} style={railStyle}>{footer}</footer> : null;

	if ( !collapsible ) {
		return (
			<Tag class={cx( "el-section", classContainer )} data-as={Tag} data-rail-guide={railGuide ? "" : undefined}>
				<header style={railHeaderStyle} {...sticky}>
					<Header {...headerProps} />
				</header>
				{content}
				{footerNode}
			</Tag>
		);
	}
	return (
		<Tag class={cx( "el-section", classContainer )} data-as={Tag} data-rail-guide={railGuide ? "" : undefined}>
			<details class="el-section-details" open={!collapsed}>
				<summary class="el-section-toggle" style={railHeaderStyle} {...sticky}>
					<Header {...headerProps} />
				</summary>
				{content}
				{!collapseNotFooter && footerNode}
			</details>
			{collapseNotFooter && footerNode}
		</Tag>
	);
}
