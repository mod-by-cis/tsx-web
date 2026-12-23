/**
 * @project-metadata
 * @path ./elements/universal/Checkbox.elements.tsx
 * @module elements/universal/Checkbox.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Checkbox: pole wyboru z opisem po lewej.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Pole wyboru (tak/nie) z opisem po lewej; cały wiersz jest klikalny.
 *
 * ```tsx
 * import { Checkbox } from "@cis/tsx-web/elements/universal/checkbox";
 *
 * <Checkbox checked={widac} onChange={( v ) => ustaw( v )}>Środki ciężkości</Checkbox>
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Właściwości `Checkbox`. */
export interface CheckboxProps {
	/** czy zaznaczone */
	checked: boolean;
	/** zmiana zaznaczenia (działa w ożywianym komponencie) */
	onChange?: (( checked: boolean ) => void) | undefined;
	/** opis po lewej; bez niego samo pole */
	children?: ComponentChildren | undefined;
	/** podpowiedź po najechaniu */
	title?: string | undefined;
	/** wyłączone */
	disabled?: boolean | undefined;
	/** id pola */
	id?: string | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Pole wyboru z opisem. */
export function Checkbox( { checked, onChange, children, title, disabled = false, id, class: className }: CheckboxProps ): VNode {
	return (
		<label class={cx( "el-checkbox", disabled && "el-checkbox-disabled", className )} title={title}>
			{children !== undefined && <span class="el-checkbox-text">{children}</span>}
			<input
				type="checkbox"
				id={id}
				class="el-checkbox-box"
				checked={checked}
				disabled={disabled}
				onChange={onChange && ( ( e: Event ) => onChange( e.currentTarget instanceof HTMLInputElement && e.currentTarget.checked ) )}
			/>
		</label>
	);
}
