// @project-metadata
// Path: widget/parts.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Widgety paczki dla silnika: adres importu → CSS, moduł i plik (znaczenie pól: core/page/parts.ts). */
import type { Part, PartAddress } from "../core/page/parts.ts";
import bindtitleCss from "../core/routes/bindtitle.css" with { type: "text" };
import tableCss from "./Table.widget.css" with { type: "text" };
import titleCss from "./Title.widgets.css" with { type: "text" };

export const WIDGETS: readonly (readonly [ PartAddress, Part ])[] = [
	[ "@cis/tsx-web/widget/table", [ [ tableCss ], () => import( "./Table.widget.tsx" ), "widget/Table.widget.tsx" ] ],
	// TitleSection i TitleArticle pokazują nagłówek przez Title, więc potrzebują też jego stylu
	[ "@cis/tsx-web/widget/title", [ [ bindtitleCss, titleCss ], () => import( "./Title.widgets.tsx" ), "widget/Title.widgets.tsx" ] ],
];
