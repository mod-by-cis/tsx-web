// @project-metadata
// Path: core/common/messages.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Komunikat w dwóch językach: brytyjski angielski i polski. */
export type Komunikat = readonly [ en: string, pl: string ];

/** Dwa wiersze pod sobą, każdy ze znakiem języka. */
export const wDwochJezykach = ( [ en, pl ]: Komunikat ): string => `EN  ${en}\nPL  ${pl}`;
