/**
 * @project-metadata
 * @path ./elements/universal/Paragraph.elements.tsx
 * @module elements/universal/Paragraph.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element P: akapit tekstu z opcjonalnym wcięciem i rozmiarem.
 */

/** @jsxRuntime classic */
/** @jsx h */

import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Długość CSS w obsługiwanej jednostce, np. "1.5rem", "24px", "2em". */
export type Size = `${number}${"rem" | "em" | "px"}`;

export interface PProps {
	children: ComponentChildren;
	noindent?: boolean;
	class?: string;
	sizeText?: Size;
	sizeIndent?: Size;
}

export function P( { children, sizeText, sizeIndent, class: className, noindent = false }: PProps ): VNode {
	return (
		<p
			class={cx( noindent ? "el-paragraph-no-indent" : "el-paragraph", className )}
			style={{
				...( sizeText && { fontSize: sizeText } ),
				...( sizeIndent && { textIndent: sizeIndent } ),
			}}
		>
			{children}
		</p>
	);
}
