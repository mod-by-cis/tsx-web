/**
 * @project-metadata
 * @path ./elements/universal/Label.elements.tsx
 * @module elements/universal/Label.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Label: podpis kontrolki albo wartości, z odczytem po prawej.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Podpis: tekst po lewej, opcjonalny odczyt po prawej (np. „Krycie ścian” i „88%”).
 *
 * ```tsx
 * import { Label } from "@cis/tsx-web/elements/universal/label";
 *
 * <Label for="krycie" value="88%">Krycie ścian</Label>
 * <Label>Środek kostki</Label>
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Właściwości `Label`. */
export interface LabelProps {
	/** tekst podpisu */
	children: ComponentChildren;
	/** odczyt po prawej, np. "88%" albo "λ = 2.00" */
	value?: ComponentChildren | undefined;
	/** id kontrolki, którą podpis opisuje; z nim podpis to `<label>` */
	for?: string | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Podpis kontrolki albo wartości. */
export function Label( { children, value, for: htmlFor, class: className }: LabelProps ): VNode {
	return (
		<div class={cx( "el-label", className )}>
			{htmlFor === undefined ? <span class="el-label-text">{children}</span> : <label class="el-label-text" for={htmlFor}>{children}</label>}
			{value !== undefined && <span class="el-label-value">{value}</span>}
		</div>
	);
}
