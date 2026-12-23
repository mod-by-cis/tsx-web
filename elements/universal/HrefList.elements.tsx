/**
 * @project-metadata
 * @path ./elements/universal/HrefList.elements.tsx
 * @module elements/universal/HrefList.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element HrefList: cienka stopka z linkami przyklejona do dołu okna.
 */

/** @jsxRuntime classic */
/** @jsx h */

import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { VNode } from "../../core/preact/types.ts";

export interface HrefListItem {
	name: string;
	href: string;
}

export interface HrefListProps {
	items: HrefListItem[];
	class?: string;
}

/**
 * Cienka stopka przyklejona do dołu okna.
 *
 *   <HrefList items={[
 *     { name: "GitHub", href: "https://github.com/mod-by-cis/tsx-web" },
 *     { name: "Facebook", href: "https://www.facebook.com/Cisowski/" },
 *   ]} />
 */
export function HrefList( { items, class: className }: HrefListProps ): VNode {
	return (
		<footer class={cx( "el-href-list", className )} aria-label="Stopka" data-sticky-bar="bottom">
			{items.map( ( { name, href } ) => <a key={href} href={href}>{name}</a> )}
		</footer>
	);
}
