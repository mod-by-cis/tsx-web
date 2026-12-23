/**
 * @project-metadata
 * @path ./infra/deno/jobs/bilingual.ts
 * @module infra/deno/jobs/bilingual
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Komunikaty CLI w dwóch językach (angielski i polski) i ich wypisywanie.
 */

/** Komunikat w dwóch językach: brytyjski angielski i polski. */
export type BilingualMessage = readonly [ en: string, pl: string ];

/** Dwa wiersze pod sobą, każdy ze znakiem języka. */
export const formatBilingual = ( [ en, pl ]: BilingualMessage ): string => `EN  ${en}\nPL  ${pl}`;
