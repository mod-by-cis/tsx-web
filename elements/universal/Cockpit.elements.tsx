/**
 * @project-metadata
 * @path ./elements/universal/Cockpit.elements.tsx
 * @module elements/universal/Cockpit.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Cockpit: układ z ciałem i szufladami (lewa, prawa, górna, dolna), zmiana rozmiaru i modale.
 */

/** @jsxRuntime classic */
/** @jsx h */

/**
 * Element Cockpit: szkielet widoku roboczego — ciało (`body`), szuflady po czterech stronach i modale.
 *
 * Cockpit nie ma własnego stanu: to, czy szuflada jest otwarta, jak jest szeroka i który modal widać,
 * podaje miejsce użycia. W ożywianym komponencie (`*.hydration.tsx`) stan trzyma komponent, a Cockpit
 * tylko go pokazuje; zmianę szerokości szuflady zgłasza przez `onResize`.
 *
 * ```tsx
 * import { Cockpit } from "@cis/tsx-web/elements/universal/cockpit";
 *
 * <Cockpit
 * 	axisMode="RowCol"
 * 	fill
 * 	defaultKeepMounted
 * 	body={<canvas />}
 * 	left={[ { id: "ustawienia", open: panelOtwarty, size: `${szerokosc}px`, resize: { enabled: true }, content: <Ustawienia /> } ]}
 * 	onResize={( _strona, _szuflada, px ) => setSzerokosc( px )}
 * />
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Strona, przy której stoi szuflada. */
export type CockpitSide = "top" | "bottom" | "left" | "right";

/**
 * Układ: pierwsza część nazwy to korzeń, druga — środek.
 * "RowCol" — na korzeniu Row: lewa i prawa na całą wysokość, w środku Col: górna, ciało, dolna;
 * "ColRow" — na korzeniu Col: górna i dolna na całą szerokość, w środku Row: lewa, ciało, prawa;
 * "…Reversed" — para na korzeniu zamienia się stronami ("RowColReversed": lewa ↔ prawa, "ColRowReversed": górna ↔ dolna).
 */
export type CockpitAxisMode = "ColRow" | "RowCol" | "ColRowReversed" | "RowColReversed";

/** Uchwyt zmiany rozmiaru przed szufladą albo za nią (w kolejności dokumentu). */
export type CockpitResizePlacement = "before" | "after";

/** Kolejność szuflad z jednej strony: jak podano, odwrotnie albo według `order`. */
export type CockpitDrawerOrder = "as-given" | "reverse" | "stack";

/**
 * Gdzie stoją szuflady:
 * "never" — obok ciała, ściskają je;
 * "narrow" — nad ciałem tylko na wąskim ekranie (poniżej 1024 px), na szerokim obok;
 * "always" — zawsze nad ciałem.
 * Nad ciałem uchwyty zmiany rozmiaru są ukryte.
 */
export type CockpitOverlay = "never" | "narrow" | "always";

/** Jedna szuflada. */
export interface CockpitDrawer {
	/** id elementu; zwracane też w `onResize` */
	id?: string | undefined;
	/** zawartość szuflady */
	content: ComponentChildren;
	/** czy szuflada jest widoczna */
	open: boolean;
	/** czy zamknięta szuflada zostaje w dokumencie (ukryta), żeby jej zawartość zachowała stan; domyślnie `defaultKeepMounted` */
	keepMounted?: boolean | undefined;
	/** szerokość (boczne) albo wysokość (górna, dolna), np. "18rem", "320px"; "content" — tak duża jak treść (najwyżej połowa Cockpitu) */
	size?: string | undefined;
	/** uchwyt zmiany rozmiaru tej szuflady; gdy brak — ustawienie strony z `CockpitProps.resize` */
	resize?: CockpitResizeConfig | undefined;
	/** miejsce w kolejności przy `drawerOrder: "stack"` */
	order?: number | undefined;
	/** dodatkowe klasy szuflady */
	class?: string | undefined;
}

/** Uchwyt zmiany rozmiaru szuflad jednej strony. */
export interface CockpitResizeConfig {
	/** czy pokazać uchwyt */
	enabled: boolean;
	/** przed szufladą albo za nią; domyślnie od strony ciała */
	placement?: CockpitResizePlacement | undefined;
	/** dodatkowe klasy uchwytu */
	class?: string | undefined;
}

/** Zawartość strony: zwykła treść (zawsze widoczna) albo lista szuflad. */
export type CockpitSlot = ComponentChildren | readonly CockpitDrawer[];

/** Modal: okno nad całym Cockpitem. */
export interface CockpitModal {
	/** id elementu */
	id: string;
	/** czy modal jest widoczny */
	open: boolean;
	/** zawartość modala */
	content: ComponentChildren;
	/** dodatkowe klasy modala */
	class?: string | undefined;
}

/** Która szuflada zmienia rozmiar: jej `id` i numer na liście strony. */
export interface CockpitDrawerRef {
	/** `id` szuflady, jeśli podano */
	readonly id: string | undefined;
	/** numer szuflady na liście tej strony (od 0); dla zwykłej treści 0 */
	readonly index: number;
}

/** Odwołanie do korzenia Cockpitu: obiekt z `useRef` albo funkcja. */
export type CockpitRootRef = { current: HTMLDivElement | null } | (( el: HTMLDivElement | null ) => void);

/** Właściwości `Cockpit`. */
export interface CockpitProps {
	/** ciało: główna zawartość, np. canvas albo svg */
	body: ComponentChildren;
	/** układ: co na korzeniu, co w środku, czy para na korzeniu jest odwrócona */
	axisMode: CockpitAxisMode;
	/** wypełnia rodzica (100% szerokości i wysokości) */
	fill: boolean;
	/** czy zamknięte szuflady zostają w dokumencie (ukryte), żeby ich zawartość zachowała stan */
	defaultKeepMounted: boolean;
	/** górna strona */
	top?: CockpitSlot | undefined;
	/** dolna strona */
	bottom?: CockpitSlot | undefined;
	/** lewa strona */
	left?: CockpitSlot | undefined;
	/** prawa strona */
	right?: CockpitSlot | undefined;
	/** uchwyty zmiany rozmiaru dla wybranych stron; szuflada może to zmienić własnym `resize` */
	resize?: Partial<Record<CockpitSide, CockpitResizeConfig>> | undefined;
	/** szuflady obok ciała czy nad nim; domyślnie "never" */
	overlay?: CockpitOverlay | undefined;
	/** kolejność szuflad z jednej strony; domyślnie "as-given" */
	drawerOrder?: CockpitDrawerOrder | undefined;
	/** modale */
	modals?: readonly CockpitModal[] | undefined;
	/** dodatkowe klasy całości */
	class?: string | undefined;
	/** styl korzenia, np. "height: 30rem; --zmienna: 1px" */
	style?: string | undefined;
	/** odwołanie do korzenia (np. dla pełnego ekranu albo pomiaru szerokości) */
	rootRef?: CockpitRootRef | undefined;
	/** woła się w trakcie przeciągania uchwytu: nowy rozmiar szuflady w pikselach (działa w ożywianym komponencie) */
	onResize?: (( side: CockpitSide, drawer: CockpitDrawerRef, sizePx: number ) => void) | undefined;
}

type ResizeHandler = CockpitProps["onResize"];

const isDrawerArray = ( slot: CockpitSlot ): slot is readonly CockpitDrawer[] => Array.isArray( slot );

/** Czy strona jest pozioma (szuflada ma szerokość) czy pionowa (wysokość). */
const isSideways = ( side: CockpitSide ): boolean => side === "left" || side === "right";

/** Domyślnie uchwyt stoi od strony ciała. */
const defaultResizePlacement = ( side: CockpitSide ): CockpitResizePlacement => side === "left" || side === "top" ? "after" : "before";

function orderDrawers( drawers: readonly CockpitDrawer[], orderMode: CockpitDrawerOrder | undefined ): readonly { drawer: CockpitDrawer; index: number }[] {
	const indexed = drawers.map( ( drawer, index ) => ( { drawer, index } ) );
	if ( orderMode === "reverse" ) return [ ...indexed ].reverse();
	if ( orderMode === "stack" ) return [ ...indexed ].sort( ( a, b ) => ( a.drawer.order ?? a.index ) - ( b.drawer.order ?? b.index ) );
	return indexed;
}

/**
 * Obsługa przeciągania uchwytu, bez własnego stanu: początek ruchu trzyma sam uchwyt w `dataset`.
 * Kierunek liczy się z położenia szuflady względem uchwytu na ekranie, więc działa też przy odwróconych stronach.
 */
function resizeHandlers( side: CockpitSide, ref: CockpitDrawerRef, placement: CockpitResizePlacement, onResize: ResizeHandler ): Record<string, unknown> {
	if ( onResize === undefined ) return {};
	const sideways = isSideways( side );
	const position = ( e: PointerEvent ): number => sideways ? e.clientX : e.clientY;
	return {
		onPointerDown: ( e: PointerEvent ) => {
			const handle = e.currentTarget;
			if ( !( handle instanceof HTMLElement ) ) return;
			const drawer = placement === "after" ? handle.previousElementSibling : handle.nextElementSibling;
			if ( !( drawer instanceof HTMLElement ) ) return;
			const [ d, u ] = [ drawer.getBoundingClientRect(), handle.getBoundingClientRect() ];
			const drawerFirst = sideways ? d.left < u.left : d.top < u.top;
			handle.dataset.start = String( position( e ) );
			handle.dataset.size = String( sideways ? d.width : d.height );
			handle.dataset.sign = drawerFirst ? "1" : "-1";
			handle.setPointerCapture( e.pointerId );
		},
		onPointerMove: ( e: PointerEvent ) => {
			const handle = e.currentTarget;
			if ( !( handle instanceof HTMLElement ) || !handle.hasPointerCapture( e.pointerId ) ) return;
			const { start, size, sign } = handle.dataset;
			const next = Number( size ) + Number( sign ) * ( position( e ) - Number( start ) );
			onResize( side, ref, Math.max( 0, Math.round( next ) ) );
		},
		onPointerUp: ( e: PointerEvent ) => {
			const handle = e.currentTarget;
			if ( handle instanceof HTMLElement && handle.hasPointerCapture( e.pointerId ) ) handle.releasePointerCapture( e.pointerId );
		},
	};
}

function renderHandle(
	side: CockpitSide,
	ref: CockpitDrawerRef,
	key: string,
	hidden: boolean,
	placement: CockpitResizePlacement,
	resizeCfg: CockpitResizeConfig | undefined,
	onResize: ResizeHandler,
): VNode {
	return (
		<div
			key={key}
			hidden={hidden}
			role="separator"
			aria-orientation={isSideways( side ) ? "vertical" : "horizontal"}
			data-resize-side={side}
			class={cx( "el-cockpit-resize", `el-cockpit-resize-${side}`, resizeCfg?.class )}
			{...resizeHandlers( side, ref, placement, onResize )}
		/>
	);
}

function renderSide(
	side: CockpitSide,
	slot: CockpitSlot | undefined,
	defaultKeepMounted: boolean,
	resizeCfg: CockpitResizeConfig | undefined,
	drawerOrder: CockpitDrawerOrder | undefined,
	onResize: ResizeHandler,
): VNode[] {
	if ( slot === undefined ) return [];
	const placementOf = ( cfg: CockpitResizeConfig ): CockpitResizePlacement => cfg.placement ?? defaultResizePlacement( side );
	const withHandle = ( aside: VNode, handle: VNode, placement: CockpitResizePlacement ): VNode[] => placement === "after" ? [ aside, handle ] : [ handle, aside ];

	if ( !isDrawerArray( slot ) ) {
		const ref: CockpitDrawerRef = { id: undefined, index: 0 };
		const aside = (
			<aside key={side} data-side={side} class={cx( "el-cockpit-drawer", `el-cockpit-drawer-${side}` )}>
				{slot}
			</aside>
		);
		if ( resizeCfg?.enabled !== true ) return [ aside ];
		const placement = placementOf( resizeCfg );
		return withHandle( aside, renderHandle( side, ref, `${side}-resize`, false, placement, resizeCfg, onResize ), placement );
	}

	return orderDrawers( slot, drawerOrder ).flatMap( ( { drawer, index } ) => {
		const isOpen = drawer.open === true;
		if ( !isOpen && !( drawer.keepMounted ?? defaultKeepMounted ) ) return [];

		const styleParts: string[] = [];
		const fit = drawer.size === "content";
		if ( drawer.size !== undefined && !fit ) styleParts.push( `${isSideways( side ) ? "width" : "height"}: ${drawer.size}` );
		if ( drawerOrder === "stack" && drawer.order !== undefined ) styleParts.push( `z-index: ${drawer.order}` );

		const aside = (
			<aside
				key={drawer.id ?? `${side}-${index}`}
				id={drawer.id}
				hidden={!isOpen}
				data-side={side}
				data-open={isOpen ? "true" : "false"}
				style={styleParts.length > 0 ? styleParts.join( "; " ) : undefined}
				class={cx( "el-cockpit-drawer", `el-cockpit-drawer-${side}`, fit && "el-cockpit-drawer-fit", drawer.class )}
			>
				{drawer.content}
			</aside>
		);
		const cfg = drawer.resize ?? resizeCfg;
		if ( cfg?.enabled !== true ) return [ aside ];
		const ref: CockpitDrawerRef = { id: drawer.id, index };
		const placement = placementOf( cfg );
		return withHandle( aside, renderHandle( side, ref, `${side}-resize-${index}`, !isOpen, placement, cfg, onResize ), placement );
	} );
}

/** Szkielet widoku: ciało, szuflady po czterech stronach i modale. Stan (otwarcie, rozmiar) podaje miejsce użycia. */
export function Cockpit( props: CockpitProps ): VNode {
	const {
		body,
		axisMode,
		fill,
		defaultKeepMounted,
		top,
		bottom,
		left,
		right,
		resize,
		overlay = "never",
		drawerOrder,
		modals,
		class: className,
		style,
		rootRef,
		onResize,
	} = props;

	const side = ( s: CockpitSide, slot: CockpitSlot | undefined ) => renderSide( s, slot, defaultKeepMounted, resize?.[s], drawerOrder, onResize );
	const bodyNode = <div class="el-cockpit-body">{body}</div>;

	// pierwsza para stoi na korzeniu, druga razem z ciałem w środku
	const content = axisMode === "RowCol" || axisMode === "RowColReversed"
		? (
			<div class="el-cockpit-frame">
				{side( "left", left )}
				<div class="el-cockpit-vertical">
					{side( "top", top )}
					{bodyNode}
					{side( "bottom", bottom )}
				</div>
				{side( "right", right )}
			</div>
		)
		: (
			<div class="el-cockpit-frame">
				{side( "top", top )}
				<div class="el-cockpit-main">
					{side( "left", left )}
					{bodyNode}
					{side( "right", right )}
				</div>
				{side( "bottom", bottom )}
			</div>
		);

	const openModals = modals?.filter( ( modal ) => modal.open ) ?? [];

	return (
		<div
			ref={rootRef}
			style={style}
			data-axis-mode={axisMode}
			data-drawer-order={drawerOrder ?? "as-given"}
			data-overlay={overlay}
			class={cx( "el-cockpit", `el-cockpit-axis-${axisMode}`, `el-cockpit-overlay-${overlay}`, fill && "el-cockpit-fill", className )}
		>
			{content}
			{openModals.length > 0 && (
				<div class="el-cockpit-modals">
					{openModals.map( ( modal ) => (
						<div key={modal.id} id={modal.id} role="dialog" aria-modal="true" class={cx( "el-cockpit-modal", modal.class )}>
							{modal.content}
						</div>
					) )}
				</div>
			)}
		</div>
	);
}
