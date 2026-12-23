/**
 * @project-metadata
 * @path ./controls/parts.ts
 * @module controls/parts
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Kontrole widoku dla silnika: adres importu, moduł i plik dla przeglądarki (bez CSS).
 */

/**
 * Kontrole widoku dla silnika (znaczenie pól: core/page/parts.ts). Nie mają CSS; rejestr jest po to,
 * żeby ożywiany komponent dostał ich pliki w przeglądarce: przeglądarka bierze pliki paczki tylko z rejestru części.
 * Każda kontrola ma dwa adresy: pełny (`@cis/tsx-web/controls/d2/view`) i skrót z `imports` projektu (`@c/d2/view`).
 */
import { aliased, type Part, PART_ALIASES, type PartAddress } from "../core/page/parts.ts";

const [ , , , CONTROLS_GROUP ] = PART_ALIASES; // [ "@c/", "controls/" ]

/** Kontrola: nazwa w adresie (to samo co ścieżka pliku bez „.ts”) i moduł. */
const part = ( name: string, module: () => Promise<object> ): (readonly [ PartAddress, Part ])[] => aliased( CONTROLS_GROUP, name, [ [], module, `controls/${name}.ts` ] );

export const CONTROLS: readonly (readonly [ PartAddress, Part ])[] = [
	...part( "pointer-off", () => import( "./pointer-off.ts" ) ),
	...part( "d2/names", () => import( "./d2/names.ts" ) ),
	...part( "d2/pi-fraction", () => import( "./d2/pi-fraction.ts" ) ),
	...part( "d2/view", () => import( "./d2/view.ts" ) ),
	...part( "d2/stick", () => import( "./d2/stick.ts" ) ),
	...part( "d2/knob", () => import( "./d2/knob.ts" ) ),
	...part( "d2/pointer", () => import( "./d2/pointer.ts" ) ),
	...part( "d3/names", () => import( "./d3/names.ts" ) ),
	...part( "d3/view", () => import( "./d3/view.ts" ) ),
	...part( "d3/pointer", () => import( "./d3/pointer.ts" ) ),
];
