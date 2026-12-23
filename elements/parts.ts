/**
 * @project-metadata
 * @path ./elements/parts.ts
 * @module elements/parts
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Elementy paczki dla silnika: adres importu, arkusze CSS, moduł i plik dla przeglądarki.
 */

/** Elementy paczki dla silnika: adres importu → CSS, moduł i plik (znaczenie pól: core/page/parts.ts). */
import type { Part, PartAddress } from "../core/page/parts.ts";
import tableCss from "./Table.element.css" with { type: "text" };
import sectionCss from "./Section.elements.css" with { type: "text" };
import sectionChildrenPresetCss from "./Section.children-preset.elements.css" with { type: "text" };
import paragraphCss from "./Paragraph.elements.css" with { type: "text" };
import hrefListCss from "./HrefList.elements.css" with { type: "text" };
import cockpitCss from "./Cockpit.elements.css" with { type: "text" };

export const ELEMENTS: readonly (readonly [ PartAddress, Part ])[] = [
	[
		"@cis/tsx-web/elements/table",
		[
			[ tableCss ],
			() => import( "./Table.element.tsx" ),
			"elements/Table.element.tsx",
		],
	],
	[
		"@cis/tsx-web/elements/section",
		[
			[ sectionCss, sectionChildrenPresetCss ],
			() => import( "./Section.elements.tsx" ),
			"elements/Section.elements.tsx",
		],
	],
	[
		"@cis/tsx-web/elements/p",
		[
			[ paragraphCss ],
			() => import( "./Paragraph.elements.tsx" ),
			"elements/Paragraph.elements.tsx",
		],
	],
	[
		"@cis/tsx-web/elements/href-list",
		[
			[ hrefListCss ],
			() => import( "./HrefList.elements.tsx" ),
			"elements/HrefList.elements.tsx",
		],
	],
	[
		"@cis/tsx-web/elements/cockpit",
		[
			[ cockpitCss ],
			() => import( "./Cockpit.elements.tsx" ),
			"elements/Cockpit.elements.tsx",
		],
	],
];
