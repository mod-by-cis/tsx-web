// mapping/engine-tsx/preact-state.map-entry-points.ts
/*
PRZEGLĄD DRZEWA PLIKÓW I DEKLARACJI TYPÓW (UNPKG):
- @preact/signals@2.12.0        -> https://unpkg.com/@preact/signals@2.12.0/
- @preact/signals@2.11.4        -> https://unpkg.com/@preact/signals@2.11.4/
- @preact/signals-core@1.15.0   -> https://unpkg.com/@preact/signals-core@1.15.0/

ZAMIENIONA MAPA (IMPORT MAP):
{
  "@preact/signals": "https://esm.sh/@preact/signals@2.12.0",
  "@preact/signals/": "https://esm.sh/@preact/signals@2.11.4/",
  "@preact/signals-core": "https://esm.sh/@preact/signals-core@1.15.0",
  "@preact/signals-core/": "https://esm.sh/@preact/signals-core@1.15.0/"
}

SKŁAD ENTRY POINTS:
- @preact/signals            -> integracja sygnałów z Preact (signal, computed, effect, batch, untracked, useSignal, useComputed, useSignalEffect) + typy (Signal, ReadonlySignal)
- @preact/signals/utils      -> pomocnicze komponenty i hooki do pracy z sygnałami (np. Show, For, useLiveSignal, useSignalRef) [wersja 2.11.4 wg oryginalnej mapy]
- @preact/signals-core       -> czysty, niezależny od frameworka silnik reaktywności (signal, computed, effect, batch, untracked, Signal)
- @preact/signals-core/      -> brak dodatkowych publicznych podścieżek; całość API mieści się w głównym module
*/

// @preact/signals
export * as preactSignals from "https://esm.sh/@preact/signals@2.12.0";

// @preact/signals/
export * as preactSignalsUtils from "https://esm.sh/@preact/signals@2.11.4/utils";

// @preact/signals-core
export * as preactSignalsCore from "https://esm.sh/@preact/signals-core@1.15.0";
