// @project-metadata
// Path: elements/Cockpit.elements.tsx
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** @jsxRuntime classic */
/** @jsx h */

import { cx } from "../core/page/class-names.ts";
import { h } from "../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../core/preact/types.ts";

export type CockpitSide = "top" | "bottom" | "left" | "right";

export type CockpitFrameMode = "horizontal-spans" | "vertical-spans";

export type CockpitAxisMode = "ColRow" | "RowCol" | "ColRowReversed" | "RowColReversed";

export type CockpitResizePlacement = "before" | "after";

export type CockpitDrawerOrder = "as-given" | "reverse" | "stack";

export interface CockpitDrawer {
	id?: string | undefined;
	content: ComponentChildren;
	open: boolean;
	keepMounted: boolean;
	size?: string | undefined;
	order?: number | undefined;
	class?: string | undefined;
}

export interface CockpitResizeConfig {
	enabled: boolean;
	placement?: CockpitResizePlacement | undefined;
	class?: string | undefined;
}

export type CockpitSlot = ComponentChildren | readonly CockpitDrawer[];

export interface CockpitModal {
	id: string;
	open: boolean;
	content: ComponentChildren;
	class?: string | undefined;
}

export interface CockpitProps {
	body: ComponentChildren;
	frameMode: CockpitFrameMode;
	axisMode: CockpitAxisMode;
	fill: boolean;
	defaultKeepMounted: boolean;
	top?: CockpitSlot | undefined;
	bottom?: CockpitSlot | undefined;
	left?: CockpitSlot | undefined;
	right?: CockpitSlot | undefined;
	resize?: Partial<Record<CockpitSide, CockpitResizeConfig>> | undefined;
	drawerOrder?: CockpitDrawerOrder | undefined;
	modals?: readonly CockpitModal[] | undefined;
	class?: string | undefined;
}

function isDrawerArray( slot: CockpitSlot ): slot is readonly CockpitDrawer[] {
	return Array.isArray( slot );
}

function defaultResizePlacement( side: CockpitSide ): CockpitResizePlacement {
	return side === "left" || side === "top" ? "after" : "before";
}

function orderDrawers(
	drawers: readonly CockpitDrawer[],
	orderMode: CockpitDrawerOrder | undefined,
): readonly { drawer: CockpitDrawer; index: number }[] {
	const indexed = drawers.map( ( drawer, index ) => ( { drawer, index } ) );

	if ( orderMode === "reverse" ) return [ ...indexed ].reverse();
	if ( orderMode === "stack" ) {
		return [ ...indexed ].sort( ( a, b ) => ( a.drawer.order ?? a.index ) - ( b.drawer.order ?? b.index ) );
	}
	return indexed;
}

function renderSide(
	side: CockpitSide,
	slot: CockpitSlot | undefined,
	defaultKeepMounted: boolean,
	resizeCfg: CockpitResizeConfig | undefined,
	drawerOrder: CockpitDrawerOrder | undefined,
): VNode[] {
	if ( slot === undefined ) return [];

	const resizeEnabled = resizeCfg?.enabled === true;
	const resizePlacement = resizeCfg?.placement ?? defaultResizePlacement( side );

	if ( isDrawerArray( slot ) ) {
		const ordered = orderDrawers( slot, drawerOrder );
		return ordered.flatMap( ( { drawer, index } ) => {
			const isOpen = drawer.open === true;
			const keepMounted = drawer.keepMounted ?? defaultKeepMounted;
			if ( !isOpen && !keepMounted ) return [];

			const styleParts: string[] = [];
			if ( drawer.size !== undefined ) {
				styleParts.push( side === "left" || side === "right" ? `width: ${drawer.size}` : `height: ${drawer.size}` );
			}
			if ( drawerOrder === "stack" && drawer.order !== undefined ) {
				styleParts.push( `z-index: ${drawer.order}` );
			}

			const aside = (
				<aside
					key={drawer.id ?? `${side}-${index}`}
					id={drawer.id}
					hidden={!isOpen}
					data-side={side}
					data-open={isOpen ? "true" : "false"}
					style={styleParts.length > 0 ? styleParts.join( "; " ) : undefined}
					class={cx( "cockpit-drawer", `cockpit-drawer-${side}`, drawer.class )}
				>
					{drawer.content}
				</aside>
			);

			if ( !resizeEnabled ) return [ aside ];

			const handle = (
				<div
					key={`${side}-resize-${index}`}
					hidden={!isOpen}
					data-resize-side={side}
					class={cx( "cockpit-resize", `cockpit-resize-${side}`, resizeCfg?.class )}
				/>
			);

			return resizePlacement === "after" ? [ aside, handle ] : [ handle, aside ];
		} );
	}

	const baseAside = (
		<aside key={side} data-side={side} class={cx( "cockpit-drawer", `cockpit-drawer-${side}` )}>
			{slot}
		</aside>
	);

	if ( !resizeEnabled ) return [ baseAside ];

	const handle = (
		<div
			key={`${side}-resize`}
			data-resize-side={side}
			class={cx( "cockpit-resize", `cockpit-resize-${side}`, resizeCfg?.class )}
		/>
	);

	return resizePlacement === "after" ? [ baseAside, handle ] : [ handle, baseAside ];
}

export function Cockpit( props: CockpitProps ): VNode {
	const {
		body,
		frameMode,
		axisMode,
		fill,
		defaultKeepMounted,
		top,
		bottom,
		left,
		right,
		resize,
		drawerOrder,
		modals,
		class: className,
	} = props;

	const topNodes = renderSide( "top", top, defaultKeepMounted, resize?.top, drawerOrder );
	const bottomNodes = renderSide( "bottom", bottom, defaultKeepMounted, resize?.bottom, drawerOrder );
	const leftNodes = renderSide( "left", left, defaultKeepMounted, resize?.left, drawerOrder );
	const rightNodes = renderSide( "right", right, defaultKeepMounted, resize?.right, drawerOrder );

	const centerRow = (
		<div class="cockpit-main">
			{leftNodes}
			<div class="cockpit-body">{body}</div>
			{rightNodes}
		</div>
	);

	const verticalColumn = (
		<div class="cockpit-vertical">
			{topNodes}
			<div class="cockpit-body">{body}</div>
			{bottomNodes}
		</div>
	);

	const content = frameMode === "vertical-spans"
		? (
			<div class="cockpit-frame">
				{leftNodes}
				{verticalColumn}
				{rightNodes}
			</div>
		)
		: (
			<div class="cockpit-frame">
				{topNodes}
				{centerRow}
				{bottomNodes}
			</div>
		);

	const mountedModals = modals ? modals.filter( ( modal ) => modal.open === true ) : [];

	return (
		<div
			data-frame-mode={frameMode}
			data-axis-mode={axisMode}
			data-drawer-order={drawerOrder ?? "as-given"}
			class={cx(
				"cockpit",
				`cockpit-frame-${frameMode}`,
				`cockpit-axis-${axisMode}`,
				fill && "cockpit-fill",
				className,
			)}
		>
			{content}
			{mountedModals.length > 0 && (
				<div class="cockpit-modals">
					{mountedModals.map( ( modal ) => (
						<div
							key={modal.id}
							id={modal.id}
							role="dialog"
							aria-modal="true"
							class={cx( "cockpit-modal", modal.class )}
						>
							{modal.content}
						</div>
					) )}
				</div>
			)}
		</div>
	);
}
