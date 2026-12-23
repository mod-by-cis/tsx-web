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

const [ UNIVERSAL ] = PART_ALIASES; // [ "@u/", "elements/universal/" ]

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
];
