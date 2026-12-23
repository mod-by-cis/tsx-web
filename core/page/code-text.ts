/**
 * @project-metadata
 * @path ./core/page/code-text.ts
 * @module core/page/code-text
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Tekst modułu bez komentarzy i treści szablonów, do wyszukiwania importów i eksportów.
 */

/**
 * Tekst modułu bez komentarzy i bez treści szablonów `…` (template literals): w ich miejscu spacje,
 * znaki nowej linii zostają. Graf importów (core/page/styles.ts) szuka importów wyrażeniami regularnymi;
 * bez tego wziąłby za import przykład kodu z komentarza albo z tekstu typu tec`import … from "…"`.
 * Zwykłe napisy "…" i '…' zostają, bo w nich są adresy importów.
 */
export function codeText( source: string ): string {
	const out = source.split( "" );
	const blank = ( from: number, to: number ) => {
		for ( let k = from; k < to; k++ ) if ( out[k] !== "\n" ) out[k] = " ";
	};
	/** Głębokość klamr kodu w `${ … }` każdego otwartego szablonu. */
	const templates: number[] = [];
	let i = 0;
	while ( i < source.length ) {
		const c = source[i];
		const inTemplate = templates.length > 0 && templates[templates.length - 1] === -1;
		if ( inTemplate ) {
			// treść szablonu: do końca szablonu albo do `${`
			const start = i;
			while ( i < source.length && source[i] !== "`" && !( source[i] === "$" && source[i + 1] === "{" ) ) i += source[i] === "\\" ? 2 : 1;
			blank( start, i );
			if ( source[i] === "`" ) {
				out[i] = " ";
				templates.pop();
				i++;
			} else if ( i < source.length ) {
				blank( i, i + 2 );
				templates[templates.length - 1] = 0;
				i += 2;
			}
			continue;
		}
		if ( c === "/" && source[i + 1] === "/" ) {
			const end = source.indexOf( "\n", i );
			const to = end === -1 ? source.length : end;
			blank( i, to );
			i = to;
		} else if ( c === "/" && source[i + 1] === "*" ) {
			const end = source.indexOf( "*/", i + 2 );
			const to = end === -1 ? source.length : end + 2;
			blank( i, to );
			i = to;
		} else if ( c === '"' || c === "'" ) {
			i++;
			while ( i < source.length && source[i] !== c && source[i] !== "\n" ) i += source[i] === "\\" ? 2 : 1;
			i++;
		} else if ( c === "`" ) {
			out[i] = " ";
			templates.push( -1 );
			i++;
		} else {
			if ( templates.length > 0 ) {
				// kod w `${ … }`: klamry liczymy, żeby wiedzieć, gdzie wraca treść szablonu
				const depth = templates[templates.length - 1] ?? 0;
				if ( c === "{" ) templates[templates.length - 1] = depth + 1;
				else if ( c === "}" ) {
					if ( depth === 0 ) {
						out[i] = " ";
						templates[templates.length - 1] = -1;
					} else templates[templates.length - 1] = depth - 1;
				}
			}
			i++;
		}
	}
	return out.join( "" );
}
