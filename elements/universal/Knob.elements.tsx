/**
 * @project-metadata
 * @path ./elements/universal/Knob.elements.tsx
 * @module elements/universal/Knob.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Knob: pokrętło z 24 zatrzaskami co π/12; wygląd dla Knob2D z controls/d2/knob.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Pokrętło. Sam wygląd i zdarzenia wskaźnika: element nie ma własnego stanu. Obrót wskaźnika podaje miejsce użycia (`angle`),
 * a chwycenie, obracanie i puszczenie element zgłasza przez `onGrab`, `onTurn` i `onRelease`. Działa wszędzie; mysz i dotyk działają
 * w ożywianym komponencie.
 *
 * Wartości pasują wprost do `Knob2D` z `@cis/tsx-web/controls/d2/knob`:
 *
 * ```tsx
 * import { Knob } from "@cis/tsx-web/elements/universal/knob";
 *
 * <Knob angle={piRadians( rot_cp )} onGrab={( dx, dy ) => knob.grab( dx, dy )} onTurn={( dx, dy ) => knob.turn( dx, dy )} onRelease={() => knob.release()} />
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";

/** Właściwości `Knob`. */
export interface KnobProps {
	/** obrót wskaźnika w radianach, przeciwnie do wskazówek zegara; 0 — wskaźnik w górę */
	angle?: number | undefined;
	/** chwycenie: wskaźnik względem środka pokrętła w pikselach (dx w prawo, dy w dół) (działa w ożywianym komponencie) */
	onGrab?: (( dx: number, dy: number ) => void) | undefined;
	/** obracanie: wskaźnik względem środka pokrętła w pikselach (działa w ożywianym komponencie) */
	onTurn?: (( dx: number, dy: number ) => void) | undefined;
	/** puszczenie pokrętła (działa w ożywianym komponencie) */
	onRelease?: (() => void) | undefined;
	/** napis w środku, np. bieżący kąt */
	children?: ComponentChildren | undefined;
	/** podpowiedź po najechaniu i opis dla czytników ekranu */
	title?: string | undefined;
	/** wyłączone */
	disabled?: boolean | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** 24 zatrzaski co π/12: [x1, y1, x2, y2] kreski (y rysunku SVG w dół), co szósta dłuższa. */
const TICKS = Array.from( { length: 24 }, ( _, i ) => {
	const angle = i * Math.PI / 12;
	const inner = i % 6 === 0 ? 38 : 42;
	const [ c, s ] = [ Math.cos( angle ), -Math.sin( angle ) ];
	return [ c * inner, s * inner, c * 47, s * 47 ] as const;
} );

/** Wskaźnik względem środka elementu w pikselach. */
function offset( event: PointerEvent ): readonly [ dx: number, dy: number ] | null {
	const el = event.currentTarget;
	if ( !( el instanceof Element ) ) return null;
	const box = el.getBoundingClientRect();
	return [ event.clientX - ( box.left + box.width / 2 ), event.clientY - ( box.top + box.height / 2 ) ];
}

/** Pokrętło. */
export function Knob( { angle = 0, onGrab, onTurn, onRelease, children, title, disabled = false, class: className }: KnobProps ): VNode {
	// wskaźnik: 0 w górę, dodatni kąt przeciwnie do wskazówek zegara (w SVG y w dół)
	const px = -Math.sin( angle ) * 30;
	const py = -Math.cos( angle ) * 30;
	return (
		<div
			class={cx( "el-knob", disabled && "el-knob-disabled", className )}
			role="group"
			aria-label={title}
			title={title}
			onPointerDown={disabled ? undefined : ( event: PointerEvent ) => {
				if ( event.currentTarget instanceof Element ) event.currentTarget.setPointerCapture( event.pointerId );
				const o = offset( event );
				if ( o ) onGrab?.( ...o );
			}}
			onPointerMove={disabled ? undefined : ( event: PointerEvent ) => {
				if ( !( event.currentTarget instanceof Element ) || !event.currentTarget.hasPointerCapture( event.pointerId ) ) return;
				const o = offset( event );
				if ( o ) onTurn?.( ...o );
			}}
			onPointerUp={disabled ? undefined : () => onRelease?.()}
			onPointerCancel={disabled ? undefined : () => onRelease?.()}
		>
			<svg class="el-knob-svg" viewBox="-50 -50 100 100" aria-hidden="true">
				<circle class="el-knob-dial" r="36" />
				{TICKS.map( ( [ x1, y1, x2, y2 ], i ) => <line key={i} class={cx( "el-knob-tick", i % 6 === 0 && "el-knob-tick-main" )} x1={x1} y1={y1} x2={x2} y2={y2} /> )}
				<line class="el-knob-pointer" x1="0" y1="0" x2={px} y2={py} />
				<circle class="el-knob-pointer-tip" cx={px} cy={py} r="4" />
			</svg>
			{children !== undefined && <span class="el-knob-label">{children}</span>}
		</div>
	);
}
