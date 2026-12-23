/**
 * @project-metadata
 * @path ./elements/universal/Table.element.tsx
 * @module elements/universal/Table.element
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Table: siatka CSS Grid (Table, Box, Row, Col, repeat) w oknie przewijania.
 */

/** @jsxRuntime classic */
/** @jsx h */
/** @jsxFrag Fragment */

/**
 * Element Table: siatka CSS do układania części strony, z obszarami `Box`, `Row` i `Col`.
 *
 * ```tsx
 * import { Box, repeat, Table } from "@cis/tsx-web/elements/universal/table";
 *
 * <Table cols={repeat( 2, "max" )} rows={[ "auto" ]}>
 * 	<Box>lewa</Box>
 * 	<Box>prawa</Box>
 * </Table>
 * ```
 *
 * Wiki: {@link https://github.com/mod-by-cis/tsx-web/wiki/Tabela-Table | Tabela Table} (PL), {@link https://github.com/mod-by-cis/tsx-web/wiki/Table-element | Table element} (EN)
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/**
 * Siatka (CSS grid) z oknem przewijania. Najpierw deklarujesz kolumny i wiersze (ich liczbę i rozmiary),
 * potem kładziesz na siatce obszary: Box (dowolny prostokąt komórek), Row (cały wiersz), Col (cała kolumna).
 *
 *   <Table cols={["4fr", "1fr", "1fr", "4fr"]} rows={["auto", "auto", { max: "20rem" }]} gapX="0.5rem" gapY="0.5rem">
 *     <Box start={[1, 1]} headerShow="N" headerLabel="SYSTEM">…</Box>
 *     <Box start={[2, 1]} end={[3, 2]}>…</Box>          ← kolumny 2–3, wiersze 1–2 (koniec włącznie)
 *     <Row row={3} headerShow="W" headerLabel="DENO" headerDisplay={["center", -90]}>…</Row>
 *     <Col col={4}>…</Col>
 *   </Table>
 *
 * Wymiary całej tabeli:
 *   width  — domyślnie "100%"; większa (np. "150%", "1200px") → przewijanie w poziomie.
 *   height — domyślnie tyle, ile trzeba; podana (np. "30rem") → przewijanie w pionie.
 * Numery kolumn i wierszy liczymy od 1. Box/Row/Col muszą być bezpośrednimi dziećmi Table (fragmenty <>…</> są w porządku).
 * Wiele jednakowych kolumn: cols={repeat(12, "max")}.
 */

/** Długość CSS: "12px", "1.5rem", "40%", "60ch" … */
export type CssLength = `${number}${"px" | "rem" | "em" | "ch" | "ex" | "%" | "vw" | "vh"}`;

/** Rozmiar „auto, ale nie mniejszy niż min i/lub nie większy niż max” (co najmniej jedna granica). */
export type SizeBounds = { readonly min: CssLength; readonly max?: CssLength } | { readonly min?: CssLength; readonly max: CssLength };

/**
 * Rozmiar wiersza:
 *   "auto"            — według treści
 *   "20px", "30%" …   — stały (% liczy się od height tabeli; bez height działa jak "auto")
 *   { min, max }      — auto w granicach
 *   "min"             — minimalny wymagany (min-content)
 *   "fill1"           — wysokość ekranu między listwami (nawigacja u góry, FootBar u dołu);
 *                       "fill2" — dwa takie ekrany, "fill0.5" — pół
 */
export type RowSize = "auto" | "min" | CssLength | SizeBounds | Fill;

/** Wielokrotność wysokości ekranu między listwami — tylko dla wierszy. */
export type Fill = `fill${number}`;

/**
 * Rozmiar kolumny — jak wiersza, a do tego:
 *   "max"             — maksymalny dostępny: cała reszta szerokości (dzielona po równo z innymi "max")
 *   "2fr", "0.5fr" …  — jak "max", ale z wagą (np. "4fr" dostaje 4 razy więcej niż "1fr")
 * Uwaga: kolumny w % nie odliczają odstępów — 40% + 60% + gapX wystaje poza tabelę; do podziału z odstępami użyj "fr".
 */
export type ColumnSize = Exclude<RowSize, Fill> | "max" | `${number}fr`;

/** Co najmniej jeden element. */
export type NonEmpty<T> = readonly [ T, ...T[] ];

/**
 * `n` jednakowych rozmiarów — do cols i rows:
 *   cols={repeat(12, "max")}                  ← 12 równych kolumn
 *   cols={["12rem", ...repeat(3, "max")]}     ← stała + 3 równe
 *   rows={repeat(4, "auto")}
 *   rows={repeat(3, "fill1")}                 ← 3 wiersze, każdy na wysokość ekranu
 * Typ zachowuje rozmiar, więc rows={repeat(2, "max")} jest błędem kompilacji jak ["max", "max"],
 * a cols={repeat(2, "fill1")} jak ["fill1", "fill1"].
 */
export function repeat<const R extends ColumnSize | RowSize>( n: number, size: R ): NonEmpty<R> {
	if ( !Number.isInteger( n ) || n < 1 ) throw new RangeError( `Table: repeat(n) wymaga liczby całkowitej ≥ 1, jest ${n}` );
	return [ size, ...Array.from( { length: n - 1 }, () => size ) ];
}

/** Właściwości `Table`. */
export interface TableProps {
	/** kolumny siatki: ich liczba i rozmiary */
	cols: NonEmpty<ColumnSize>;
	/** wiersze siatki: ich liczba i rozmiary */
	rows: NonEmpty<RowSize>;
	/** szerokość siatki; domyślnie "100%", większa → przewijanie w poziomie */
	width?: CssLength;
	/** wysokość okna; bez niej tabela ma wysokość treści, z nią → przewijanie w pionie */
	height?: CssLength;
	/** odstęp poziomy (między kolumnami) */
	gapX?: CssLength;
	/** odstęp pionowy (między wierszami) */
	gapY?: CssLength;
	/** dodatkowe klasy okna (.el-table) */
	class?: string;
	/** obszary siatki: Box, Row, Col */
	children?: ComponentChildren;
}

/** Siatka CSS do układania części strony; obszary w niej to Box, Row i Col. */
export function Table( { cols, rows, width = "100%", height, gapX, gapY, class: className, children }: TableProps ): VNode {
	const grid = [
		`width: ${width}`,
		// z podaną wysokością siatka wypełnia okno (wtedy wiersze w % mają od czego się liczyć)
		height !== undefined && "height: 100%",
		`grid-template-columns: ${cols.map( path ).join( " " )}`,
		`grid-template-rows: ${rows.map( path ).join( " " )}`,
		gapX !== undefined && `column-gap: ${gapX}`,
		gapY !== undefined && `row-gap: ${gapY}`,
	].filter( Boolean ).join( "; " );
	return (
		<div class={cx( "el-table", className )} style={height === undefined ? undefined : `height: ${height}`}>
			<div class="el-table-grid" style={grid}>{children}</div>
		</div>
	);
}

/**
 * Wysokość ekranu między listwami: --sticky-bar-top i --sticky-bar-bottom ustawia core/page/sticky-bars.ts
 * (wysokości elementów [data-sticky-bar]); bez listew (albo bez JS) to cała wysokość okna.
 */
const SCREEN_HEIGHT = "(100dvh - var(--sticky-bar-top, 0px) - var(--sticky-bar-bottom, 0px))";

/** Rozmiar → ścieżka grid-template-*. */
function path( r: ColumnSize | RowSize ): string {
	if ( typeof r === "object" ) return `minmax(${r.min ?? "auto"}, ${r.max ?? "auto"})`;
	if ( r === "min" ) return "min-content";
	if ( r.startsWith( "fill" ) ) {
		const n = Number( r.slice( 4 ) );
		if ( !( n > 0 ) ) throw new RangeError( `Table: "${r}" — po "fill" liczba > 0, np. "fill1"` );
		return n === 1 ? `calc${SCREEN_HEIGHT}` : `calc(${SCREEN_HEIGHT} * ${n})`;
	}
	// minmax(0, …): reszta miejsca, ale długa treść (np. kod) nie rozpycha kolumny — przewija się w komórce
	if ( r === "max" ) return "minmax(0, 1fr)";
	if ( r.endsWith( "fr" ) ) return `minmax(0, ${r})`;
	return r;
}

// ——— Box, Row, Col ———

/** Strona, po której stoi nagłówek: N (góra), S (dół), E (prawo), W (lewo). */
export type Side = "N" | "S" | "E" | "W";
/** Położenie nagłówka wzdłuż jego krawędzi. */
export type Alignment = "start" | "center" | "end";
/** Obrót napisu: 0 (poziomo), 90 (o 90° w prawo), -90 (o 90° w lewo). */
export type Rotation = 0 | 90 | -90;
/** "center" albo ["center", -90]; domyślnie ["start", 0]. */
export type HeaderDisplay = Alignment | readonly [ alignment: Alignment, rotation: Rotation ];

/** Nagłówek obszaru: albo bez nagłówka, albo headerShow + headerLabel (oba wymagane). */
export type TableHeader =
	| { headerShow?: never; headerLabel?: never; headerDisplay?: never; headerClass?: never }
	| {
		/** po której stronie obszaru stoi nagłówek */
		headerShow: Side;
		/** treść nagłówka (tekst albo np. <strong>…</strong>) */
		headerLabel: ComponentChildren;
		/** położenie (start/center/end) i obrót (0/90/-90) */
		headerDisplay?: HeaderDisplay;
		/** dodatkowe klasy nagłówka */
		headerClass?: string;
	};

/** Właściwości wspólne dla Box, Row i Col. */
export interface CommonProps {
	/** dodatkowe klasy obszaru (.el-table-box) */
	class?: string;
	/** treść obszaru */
	children?: ComponentChildren;
}

/** Komórka siatki: [kolumna, wiersz], liczone od 1. */
export type Cell = readonly [ column: number, row: number ];
/** Jeden numer albo zakres [pierwszy, ostatni] (włącznie). */
export type CellRange = number | readonly [ first: number, last: number ];

/**
 * Obszar od komórki `start` do komórki `end` (włącznie). Bez `end` — jedna komórka;
 * bez `start` — przeglądarka kładzie obszar w następnej wolnej komórce.
 */
export type BoxProps = CommonProps & TableHeader & ({ start?: never; end?: never } | { start: Cell; end?: Cell });
/** Cały wiersz (albo kilka: row={[2, 3]}) na pełną szerokość siatki. */
export type RowProps = CommonProps & TableHeader & { row: CellRange };
/** Cała kolumna (albo kilka: col={[1, 2]}) na pełną wysokość siatki. */
export type ColProps = CommonProps & TableHeader & { col: CellRange };

/** Obszar siatki od komórki `start` do `end`. */
export function Box( props: BoxProps ): VNode {
	const { start, end = start } = props;
	if ( start === undefined || end === undefined ) return area( props, undefined );
	return area( props, `grid-column: ${lines( [ start[0], end[0] ] )}; grid-row: ${lines( [ start[1], end[1] ] )}` );
}

/** Cały wiersz siatki (albo kilka). */
export function Row( props: RowProps ): VNode {
	return area( props, `grid-column: 1 / -1; grid-row: ${lines( props.row )}` );
}

/** Cała kolumna siatki (albo kilka). */
export function Col( props: ColProps ): VNode {
	return area( props, `grid-row: 1 / -1; grid-column: ${lines( props.col )}` );
}

/** Zakres numerów (włącznie, od 1, w dowolnej kolejności) → linie siatki "od / do+1". */
function lines( z: CellRange ): string {
	const [ a, b ] = typeof z === "number" ? [ z, z ] : z;
	for ( const n of [ a, b ] ) {
		if ( !Number.isInteger( n ) || n < 1 ) throw new RangeError( `Table: numer kolumny/wiersza musi być liczbą całkowitą ≥ 1, jest ${n}` );
	}
	return `${Math.min( a, b )} / ${Math.max( a, b ) + 1}`;
}

function area( { class: className, children, headerShow, headerLabel, headerDisplay = "start", headerClass }: CommonProps & TableHeader, position: string | undefined ) {
	const [ alignment, rotation ] = typeof headerDisplay === "string" ? [ headerDisplay, 0 ] : headerDisplay;
	return (
		<div class={cx( "el-table-box", headerShow && `el-table-box-${headerShow}`, className )} style={position}>
			{headerShow && (
				<div class={cx( "el-table-header", `el-table-header-${alignment}`, headerClass )}>
					<span class={cx( "el-table-header-text", rotation === 90 && "el-table-rotate-right", rotation === -90 && "el-table-rotate-left" )}>{headerLabel}</span>
				</div>
			)}
			<div class="el-table-content">{children}</div>
		</div>
	);
}
