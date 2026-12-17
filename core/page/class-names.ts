// @project-metadata
// Path: core/page/class-names.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Łączy nazwy klas CSS; puste i niepodane pomija. */
export const cx = ( ...names: (string | false | null | undefined)[] ): string => names.filter( Boolean ).join( " " );
