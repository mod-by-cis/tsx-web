/**
 * @project-metadata
 * @path ./elements/universal/Slider.elements.tsx
 * @module elements/universal/Slider.elements
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Element Slider: suwak z podpisem, odczytem, polem liczbowym i jednostką.
 */

/** @jsxRuntime classic */
/** @jsx h */
/**
 * Suwak (`<input type="range">`) w dwóch układach:
 * - "stack": podpis i odczyt nad suwakiem (np. „Krycie ścian … 88%”);
 * - "row": jeden wiersz — podpis, suwak, pole liczbowe, jednostka (np. „obrót o-hor … 173,2 °”).
 *
 * ```tsx
 * import { Slider } from "@cis/tsx-web/elements/universal/slider";
 *
 * <Slider label="Krycie ścian" readout="88%" value={88} min={15} max={100} step={1} onInput={( v ) => ustaw( v )} />
 * <Slider layout="row" label="aX" unit="°" field value={kat} min={-180} max={180} step={1} onInput={obroc} />
 * ```
 *
 * Pole liczbowe może pokazywać inną wartość niż suwak (`fieldValue`, `onField`), np. suwak w skali log₂, a pole w procentach.
 *
 * @module
 */
import { cx } from "../../core/page/class-names.ts";
import { h } from "../../core/preact/bridge.ts";
import type { ComponentChildren, VNode } from "../../core/preact/types.ts";
import { Input } from "./Input.elements.tsx";

/** Układ suwaka: podpis nad suwakiem albo wszystko w jednym wierszu. */
export type SliderLayout = "stack" | "row";

/** Właściwości `Slider`. */
export interface SliderProps {
	/** wartość suwaka */
	value: number;
	/** najmniejsza wartość */
	min: number;
	/** największa wartość */
	max: number;
	/** krok; "any" — dowolna dokładność */
	step: number | "any";
	/** zmiana w trakcie przesuwania (działa w ożywianym komponencie) */
	onInput?: (( value: number ) => void) | undefined;
	/** podpis */
	label?: ComponentChildren | undefined;
	/** układ; domyślnie "stack" */
	layout?: SliderLayout | undefined;
	/** "stack": odczyt po prawej od podpisu, np. "88%" */
	readout?: ComponentChildren | undefined;
	/** "row": pole liczbowe za suwakiem */
	field?: boolean | undefined;
	/** wartość pola liczbowego; domyślnie `value` */
	fieldValue?: number | undefined;
	/** najmniejsza liczba w polu; domyślnie `min` */
	fieldMin?: number | undefined;
	/** największa liczba w polu; domyślnie `max` */
	fieldMax?: number | undefined;
	/** zatwierdzona liczba z pola (Enter albo wyjście z pola); domyślnie `onInput` */
	onField?: (( value: number ) => void) | undefined;
	/** "row": jednostka za polem, np. "°" albo "%" */
	unit?: string | undefined;
	/** wyłączony */
	disabled?: boolean | undefined;
	/** id suwaka (podpis wskazuje go przez `for`) */
	id?: string | undefined;
	/** dodatkowe klasy */
	class?: string | undefined;
}

/** Liczba do pola: najwyżej 2 miejsca po przecinku, bez zbędnych zer. */
const shown = ( value: number ): string => String( Number( value.toFixed( 2 ) ) );

/** Suwak z podpisem. */
export function Slider( props: SliderProps ): VNode {
	const { value, min, max, step, onInput, label, layout = "stack", readout, disabled = false, id, class: className } = props;
	const track = (
		<input
			type="range"
			id={id}
			class="el-slider-track"
			value={String( value )}
			min={min}
			max={max}
			step={step}
			disabled={disabled}
			onInput={onInput && ( ( e: Event ) => e.currentTarget instanceof HTMLInputElement && onInput( Number( e.currentTarget.value ) ) )}
		/>
	);

	if ( layout === "stack" ) {
		return (
			<div class={cx( "el-slider", "el-slider-stack", className )}>
				{( label !== undefined || readout !== undefined ) && (
					<div class="el-slider-head">
						<label class="el-slider-label" for={id}>{label}</label>
						{readout !== undefined && <span class="el-slider-readout">{readout}</span>}
					</div>
				)}
				{track}
			</div>
		);
	}

	const { field = false, fieldValue = value, fieldMin = min, fieldMax = max, onField = onInput, unit } = props;
	const commit = ( text: string ): void => {
		if ( text === "" || onField === undefined ) return;
		onField( Math.min( Math.max( Number( text ), fieldMin ), fieldMax ) );
	};
	return (
		<label class={cx( "el-slider", "el-slider-row", className )}>
			<span class="el-slider-label">{label}</span>
			{track}
			{field && (
				<Input type="number" size="sm" mono class="el-slider-field" value={shown( fieldValue )} min={fieldMin} max={fieldMax} step="any" disabled={disabled} onChange={commit} />
			)}
			{unit !== undefined && <span class="el-slider-unit">{unit}</span>}
		</label>
	);
}
