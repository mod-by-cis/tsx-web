// @project-metadata
// Path: mapping/all.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/** Wszystkie karty spisu: biblioteki, których tsx-web używa albo które oferuje projektom. */
import type { ImportLine, Library } from "./library.ts";
import { PREACT } from "./engine-tsx/preact.map-entry-points.ts";
import { PREACT_SIGNALS } from "./engine-tsx/preact-state.map-entry-points.ts";
import { KATEX } from "./ext-math-notation/katex.map-entry-points.ts";
import { HIGHLIGHT_JS } from "./ext-syntax-highlighting/highlight.map-entry-points.ts";

export const LIBRARIES: readonly Library<readonly ImportLine[]>[] = [ PREACT, PREACT_SIGNALS, KATEX, HIGHLIGHT_JS ];
