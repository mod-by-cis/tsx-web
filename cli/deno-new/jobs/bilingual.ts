/**
 * @project-metadata
 * @path ./cli/deno-new/jobs/bilingual.ts
 * @module cli/deno-new/jobs/bilingual
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

/** Komunikat w dwóch językach: brytyjski angielski i polski. */
export type BilingualMessage = readonly [ en: string, pl: string ];

/** Dwa wiersze pod sobą, każdy ze znakiem języka. */
export const formatBilingual = ( [ en, pl ]: BilingualMessage ): string => `EN  ${en}\nPL  ${pl}`;
