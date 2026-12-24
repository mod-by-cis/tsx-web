/**
 * @project-metadata
 * @path ./elements/universal/Stick.elements.tsx
 * @module elements/universal/Stick.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Stick: kółko ruchu z gałką i 24 kierunkami; wygląd dla Stick2D z controls/d2/stick.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Kółko ruchu. Sam wygląd i zdarzenia wskaźnika: element nie ma własnego stanu. Położenie gałki podaje miejsce użycia (`thumb`),
 * a wychylenie i puszczenie element zgłasza przez `onTilt` i `onRelease`. Działa wszędzie; mysz i dotyk działają w ożywianym komponencie.
 *
 * Wartości z `onTilt` pasują wprost do `Stick2D.tilt` z `@cis/tsx-web/controls/d2/stick`:
 *
 * ```tsx
 * import { Stick } from "@cis/tsx-web/elements/universal/stick";
 *
 * <Stick thumb={gałka} onTilt={( dx, dy, r ) => stick.tilt( dx, dy, r )} onRelease={() => stick.release()} />
 * ```
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { VNode } from "../../core/preact/types.ts";

/** Położenie gałki względem środka jako ułamek zasięgu: [x w prawo, y w górę], każdy od -1 do 1. */
export type StickThumb = readonly [ x: number, y: number ];

/** Właściwości `Stick`. */
export interface StickProps {
	/** położenie gałki; bez niego gałka stoi w środku */
	thumb?: StickThumb | undefined;
	/** wychylenie: wskaźnik względem środka kółka w pikselach (dx w prawo, dy w dół) i zasięg gałki w pikselach (działa w ożywianym komponencie) */
	onTilt?: (( dx: number, dy: number, radius: number ) => void) | undefined;
	/** puszczenie kółka (działa w ożywianym komponencie) */
	onRelease?: (() => void) | undefined;
	/** podpowiedź po najechaniu i opis dla czytników ekranu */
	title?: string | undefined;
	/** wyłączone */
	disabled?: boolean | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Zasięg gałki w jednostkach rysunku (promień kółka to 50). */
const REACH = 30;

/** 24 kierunki co π/12: [x, y] znacznika na obwodzie (y rysunku SVG w dół). */
const MARKS = Array.from( { length: 24 }, ( _, i ) => {
	const angle = i * Math.PI / 12;
	return [ Math.cos( angle ) * 44, -Math.sin( angle ) * 44, i % 6 === 0 ] as const;
} );

/** Wskaźnik względem środka elementu i zasięg gałki w pikselach. */
function measure( event: PointerEvent ): readonly [ dx: number, dy: number, radius: number ] | null {
	const el = event.currentTarget;
	if ( !( el instanceof Element ) ) return null;
	const box = el.getBoundingClientRect();
	const half = Math.min( box.width, box.height ) / 2;
	return [ event.clientX - ( box.left + box.width / 2 ), event.clientY - ( box.top + box.height / 2 ), half * REACH / 50 ];
}

/** Kółko ruchu. */
export function Stick( { thumb = [ 0, 0 ], onTilt, onRelease, title, disabled = false, class: className }: StickProps ): VNode {
	const tilt = ( event: PointerEvent ) => {
		const m = measure( event );
		if ( m ) onTilt?.( ...m );
	};
	const [ x, y ] = thumb;
	return (
		<div
			class={cx( "el-stick", disabled && "el-stick-disabled", className )}
			role="group"
			aria-label={title}
			title={title}
			onPointerDown={disabled ? undefined : ( event: PointerEvent ) => {
				if ( event.currentTarget instanceof Element ) event.currentTarget.setPointerCapture( event.pointerId );
				tilt( event );
			}}
			onPointerMove={disabled ? undefined : ( event: PointerEvent ) => {
				if ( event.currentTarget instanceof Element && event.currentTarget.hasPointerCapture( event.pointerId ) ) tilt( event );
			}}
			onPointerUp={disabled ? undefined : () => onRelease?.()}
			onPointerCancel={disabled ? undefined : () => onRelease?.()}
		>
			<svg class="el-stick-svg" viewBox="-50 -50 100 100" aria-hidden="true">
				<circle class="el-stick-ring" r="48" />
				{MARKS.map( ( [ mx, my, main ], i ) => <circle key={i} class={cx( "el-stick-mark", main && "el-stick-mark-main" )} cx={mx} cy={my} r={main ? 2.6 : 1.6} /> )}
				<line class="el-stick-arm" x1="0" y1="0" x2={x * REACH} y2={-y * REACH} />
				<circle class="el-stick-thumb" cx={x * REACH} cy={-y * REACH} r="16" />
			</svg>
		</div>
	);
}
