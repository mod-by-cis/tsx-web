// @project-metadata
// Path: elements/parts.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Elementy paczki dla silnika: adres importu → CSS, moduł i plik (znaczenie pól: core/page/parts.ts). */
import type { Part, PartAddress } from "../core/page/parts.ts";
import bindtitleCss from "../core/routes/bindtitle.css" with { type: "text" };
import tableCss from "./Table.element.css" with { type: "text" };
import titleCss from "./Title.elements.css" with { type: "text" };

export const ELEMENTS: readonly (readonly [ PartAddress, Part ])[] = [
	[ "@cis/tsx-web/elements/table", [ [ tableCss ], () => import( "./Table.element.tsx" ), "elements/Table.element.tsx" ] ],
	// TitleSection i TitleArticle pokazują nagłówek przez Title, więc potrzebują też jego stylu
	[ "@cis/tsx-web/elements/title", [ [ bindtitleCss, titleCss ], () => import( "./Title.elements.tsx" ), "elements/Title.elements.tsx" ] ],
];
