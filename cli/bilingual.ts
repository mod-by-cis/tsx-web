// @project-metadata
// Path: cli/bilingual.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Komunikat w dwóch językach: brytyjski angielski i polski. */
export type BilingualMessage = readonly [ en: string, pl: string ];

/** Dwa wiersze pod sobą, każdy ze znakiem języka. */
export const formatBilingual = ( [ en, pl ]: BilingualMessage ): string => `EN  ${en}\nPL  ${pl}`;
