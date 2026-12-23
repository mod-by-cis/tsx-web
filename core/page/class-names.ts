/**
 * @project-metadata
 * @path ./core/page/class-names.ts
 * @module core/page/class-names
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description cx: łączy nazwy klas CSS, pomija puste i niepodane.
 */

/** Łączy nazwy klas CSS; puste i niepodane pomija. */
export const cx = ( ...names: (string | false | null | undefined)[] ): string => names.filter( Boolean ).join( " " );
