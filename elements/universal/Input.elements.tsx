/**
 * @project-metadata
 * @path ./elements/universal/Input.elements.tsx
 * @module elements/universal/Input.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Input: pole tekstowe albo liczbowe.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Pole do wpisania tekstu albo liczby.
 *
 * ```tsx
 * import { Input } from "@cis/tsx-web/elements/universal/input";
 *
 * <Input type="text" value={litera} label="Litera 1" align="center" mono onInput={( v ) => ustaw( v )} />
 * <Input type="number" value={kat} min={-180} max={180} step="any" onChange={( v ) => obroc( Number( v ) )} />
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { VNode } from "../../core/preact/types.ts";
import type { ControlSize } from "./Button.elements.tsx";

/** Rodzaj pola: tekst albo liczba. */
export type InputType = "text" | "number";

/** Wyrównanie tekstu w polu. */
export type InputAlign = "start" | "center" | "end";

/** Właściwości `Input`. */
export interface InputProps {
	/** rodzaj pola */
	type: InputType;
	/** wartość */
	value: string | number;
	/** każda zmiana w trakcie pisania (działa w ożywianym komponencie) */
	onInput?: (( value: string ) => void) | undefined;
	/** zatwierdzenie: Enter albo wyjście z pola (działa w ożywianym komponencie) */
	onChange?: (( value: string ) => void) | undefined;
	/** najmniejsza liczba (pole liczbowe) */
	min?: number | undefined;
	/** największa liczba (pole liczbowe) */
	max?: number | undefined;
	/** krok liczby; "any" — dowolna dokładność */
	step?: number | "any" | undefined;
	/** wielkość; domyślnie "md" */
	size?: ControlSize | undefined;
	/** wyrównanie tekstu; domyślnie "start" (liczby: "end") */
	align?: InputAlign | undefined;
	/** czcionka o stałej szerokości */
	mono?: boolean | undefined;
	/** opis pola dla czytników ekranu, gdy nie ma `<label>` */
	label?: string | undefined;
	/** podpowiedź w pustym polu */
	placeholder?: string | undefined;
	/** wyłączone */
	disabled?: boolean | undefined;
	/** id pola (np. dla `Label for`) */
	id?: string | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Wartość pola, z którego przyszło zdarzenie. */
const valueOf = ( event: Event ): string => event.currentTarget instanceof HTMLInputElement ? event.currentTarget.value : "";

/** Pole tekstowe albo liczbowe. */
export function Input(
	{ type, value, onInput, onChange, min, max, step, size = "md", align, mono = false, label, placeholder, disabled = false, id, class: className }: InputProps,
): VNode {
	const textAlign = align ?? ( type === "number" ? "end" : "start" );
	return (
		<input
			type={type}
			id={id}
			class={cx( "el-input", `el-input-${textAlign}`, size === "sm" && "el-input-sm", mono && "el-input-mono", className )}
			value={String( value )}
			min={min}
			max={max}
			step={step}
			aria-label={label}
			placeholder={placeholder}
			disabled={disabled}
			autocomplete="off"
			spellcheck={false}
			onInput={onInput && ( ( e: Event ) => onInput( valueOf( e ) ) )}
			onChange={onChange && ( ( e: Event ) => onChange( valueOf( e ) ) )}
		/>
	);
}
