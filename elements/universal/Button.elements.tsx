/**
 * @project-metadata
 * @path ./elements/universal/Button.elements.tsx
 * @module elements/universal/Button.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Button: przycisk w odmianach zwykłej, głównej, cichej i przełącznika.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Przycisk. Działa wszędzie; kliknięcie coś robi wewnątrz ożywianego komponentu (`*.hydration.tsx`).
 *
 * ```tsx
 * import { Button } from "@cis/tsx-web/elements/universal/button";
 *
 * <Button variant="primary" onClick={() => rozsun()}>Rozsuń</Button>
 * <Button pressed={zablokowane} title="Blokuje obracanie" onClick={przelacz}>🔒 Obrót</Button>
 * <Button block onClick={pokaz}><span>Pełny sześcian</span><span>24/24</span></Button>
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Wygląd przycisku: zwykły, główny (kolor akcentu) albo cichy (bez tła). */
export type ButtonVariant = "default" | "primary" | "ghost";

/** Wielkość kontrolki: mała albo zwykła. */
export type ControlSize = "sm" | "md";

/** Właściwości `Button`. */
export interface ButtonProps {
	/** treść przycisku */
	children: ComponentChildren;
	/** kliknięcie (działa w ożywianym komponencie) */
	onClick?: (( event: MouseEvent ) => void) | undefined;
	/** wygląd; domyślnie "default" */
	variant?: ButtonVariant | undefined;
	/** przełącznik: `true` — wciśnięty (aria-pressed, kolor akcentu); bez tej właściwości zwykły przycisk */
	pressed?: boolean | undefined;
	/** wielkość; domyślnie "md" */
	size?: ControlSize | undefined;
	/** cała szerokość rodzica, treść rozłożona na boki (np. nazwa po lewej, znaczek po prawej) */
	block?: boolean | undefined;
	/** podpowiedź po najechaniu */
	title?: string | undefined;
	/** wyłączony */
	disabled?: boolean | undefined;
	/** rodzaj przycisku w formularzu; domyślnie "button" */
	type?: "button" | "submit" | "reset" | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Przycisk. */
export function Button(
	{ children, onClick, variant = "default", pressed, size = "md", block = false, title, disabled = false, type = "button", class: className }: ButtonProps,
): VNode {
	return (
		<button
			type={type}
			class={cx( "el-button", `el-button-${variant}`, size === "sm" && "el-button-sm", block && "el-button-block", className )}
			aria-pressed={pressed === undefined ? undefined : String( pressed )}
			title={title}
			disabled={disabled}
			onClick={onClick}
		>
			{children}
		</button>
	);
}
