// @project-metadata
// Path: web/extras.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Dodatki paczki: renderery i widgety do użycia na stronie. Ich CSS trafia na stronę tak samo jak CSS
 * komponentów projektu — tylko wtedy, gdy strona danego dodatku używa (web/style.ts).
 */
import tableCss from "../widget/Table.widget.css" with { type: "text" };
import tecCss from "../screen/Tec.render.css" with { type: "text" };
import texCss from "../screen/Tex.render.css" with { type: "text" };
import titleCss from "../widget/Title.widgets.css" with { type: "text" };

/** Import dodatku → [jego CSS, moduł]; moduł jest potrzebny, by poznać nazwy w reeksporcie `_ANY.ts`. */
export const DODATKI = {
	"@cis/tsx-web/tec": [ tecCss, (): Promise<object> => import( "../screen/Tec.render.tsx" ) ],
	"@cis/tsx-web/tex": [ texCss, (): Promise<object> => import( "../screen/Tex.render.tsx" ) ],
	"@cis/tsx-web/table": [ tableCss, (): Promise<object> => import( "../widget/Table.widget.tsx" ) ],
	"@cis/tsx-web/title": [ titleCss, (): Promise<object> => import( "../widget/Title.widgets.tsx" ) ],
} as const satisfies Readonly<Record<string, readonly [ css: string, modul: () => Promise<object> ]>>;

/** Import dodatku, np. "@cis/tsx-web/table". */
export type Dodatek = keyof typeof DODATKI;

export const jestDodatkiem = ( spec: string ): spec is Dodatek => Object.hasOwn( DODATKI, spec );
