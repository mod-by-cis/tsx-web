/**
 * @project-metadata
 * @path ./elements/parts.ts
 * @module elements/parts
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Elementy paczki dla silnika: adres importu, arkusze CSS, moduł i plik dla przeglądarki.
 */

/**
 * Elementy paczki dla silnika: adres importu → CSS, moduł i plik (znaczenie pól: core/page/parts.ts).
 *
 * Dwie grupy: `universal/` (działają wszędzie: na serwerze i w ożywianym komponencie) i `hydration/` (wymagają ożywiania).
 * Każdy element ma dwa adresy: pełny (`@cis/tsx-web/elements/universal/section`) i skrót z `imports` projektu (`@u/section`).
 */
import { aliased, type Part, PART_ALIASES, type PartAddress } from "../core/page/parts.ts";
import tableCss from "./universal/Table.element.css" with { type: "text" };
import sectionCss from "./universal/Section.elements.css" with { type: "text" };
import sectionChildrenPresetCss from "./universal/Section.children-preset.elements.css" with { type: "text" };
import paragraphCss from "./universal/Paragraph.elements.css" with { type: "text" };
import hrefListCss from "./universal/HrefList.elements.css" with { type: "text" };
import cockpitCss from "./universal/Cockpit.elements.css" with { type: "text" };
import buttonCss from "./universal/Button.elements.css" with { type: "text" };
import labelCss from "./universal/Label.elements.css" with { type: "text" };
import inputCss from "./universal/Input.elements.css" with { type: "text" };
import checkboxCss from "./universal/Checkbox.elements.css" with { type: "text" };
import sliderCss from "./universal/Slider.elements.css" with { type: "text" };
import stickCss from "./universal/Stick.elements.css" with { type: "text" };
import knobCss from "./universal/Knob.elements.css" with { type: "text" };
import canvas3dCss from "./hydration/Canvas3D.elements.css" with { type: "text" };
import canvas2dCss from "./hydration/Canvas2D.elements.css" with { type: "text" };
import svg2dCss from "./hydration/Svg2D.elements.css" with { type: "text" };

const [ UNIVERSAL, HYDRATION ] = PART_ALIASES; // [ "@u/", "elements/universal/" ], [ "@h/", "elements/hydration/" ]

export const ELEMENTS: readonly (readonly [ PartAddress, Part ])[] = [
	...aliased( UNIVERSAL, "table", [
		[ tableCss ],
		() => import( "./universal/Table.element.tsx" ),
		"elements/universal/Table.element.tsx",
	] ),
	...aliased( UNIVERSAL, "section", [
		[ sectionCss, sectionChildrenPresetCss ],
		() => import( "./universal/Section.elements.tsx" ),
		"elements/universal/Section.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "p", [
		[ paragraphCss ],
		() => import( "./universal/Paragraph.elements.tsx" ),
		"elements/universal/Paragraph.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "href-list", [
		[ hrefListCss ],
		() => import( "./universal/HrefList.elements.tsx" ),
		"elements/universal/HrefList.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "cockpit", [
		[ cockpitCss ],
		() => import( "./universal/Cockpit.elements.tsx" ),
		"elements/universal/Cockpit.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "button", [
		[ buttonCss ],
		() => import( "./universal/Button.elements.tsx" ),
		"elements/universal/Button.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "label", [
		[ labelCss ],
		() => import( "./universal/Label.elements.tsx" ),
		"elements/universal/Label.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "input", [
		[ inputCss ],
		() => import( "./universal/Input.elements.tsx" ),
		"elements/universal/Input.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "checkbox", [
		[ checkboxCss ],
		() => import( "./universal/Checkbox.elements.tsx" ),
		"elements/universal/Checkbox.elements.tsx",
	] ),
	// Slider ma w środku pole liczbowe Input, więc niesie też jego arkusz
	...aliased( UNIVERSAL, "slider", [
		[ sliderCss, inputCss ],
		() => import( "./universal/Slider.elements.tsx" ),
		"elements/universal/Slider.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "stick", [
		[ stickCss ],
		() => import( "./universal/Stick.elements.tsx" ),
		"elements/universal/Stick.elements.tsx",
	] ),
	...aliased( UNIVERSAL, "knob", [
		[ knobCss ],
		() => import( "./universal/Knob.elements.tsx" ),
		"elements/universal/Knob.elements.tsx",
	] ),
	...aliased( HYDRATION, "canvas-3d", [
		[ canvas3dCss ],
		() => import( "./hydration/Canvas3D.elements.tsx" ),
		"elements/hydration/Canvas3D.elements.tsx",
	] ),
	...aliased( HYDRATION, "canvas-2d", [
		[ canvas2dCss ],
		() => import( "./hydration/Canvas2D.elements.tsx" ),
		"elements/hydration/Canvas2D.elements.tsx",
	] ),
	...aliased( HYDRATION, "svg-2d", [
		[ svg2dCss ],
		() => import( "./hydration/Svg2D.elements.tsx" ),
		"elements/hydration/Svg2D.elements.tsx",
	] ),
];
