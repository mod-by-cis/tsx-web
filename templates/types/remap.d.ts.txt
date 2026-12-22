// Nazwy z zestawu tsx-web, @cis/tsx-web/remap/…, dla edytora: te same typy co pod zwykłymi nazwami.
// Deno w edytorze znajduje je sam przez deno.json; ten plik jest dla TypeScriptu bez Deno (tsconfig.json).
// Typy źródłowe: types/preact.d.ts i types/preact-signals.d.ts.

declare module "@cis/tsx-web/remap/preact" {
  export * from "preact";
}
declare module "@cis/tsx-web/remap/preact/hooks" {
  export * from "preact/hooks";
}
declare module "@cis/tsx-web/remap/preact/jsx-runtime" {
  export * from "preact/jsx-runtime";
}
declare module "@cis/tsx-web/remap/preact/jsx-dev-runtime" {
  export * from "preact/jsx-dev-runtime";
}
declare module "@cis/tsx-web/remap/preact-render-to-string" {
  export * from "preact-render-to-string";
  export { default } from "preact-render-to-string";
}
declare module "@cis/tsx-web/remap/@preact/signals-core" {
  export * from "@preact/signals-core";
}
declare module "@cis/tsx-web/remap/@preact/signals" {
  export * from "@preact/signals";
}
declare module "@cis/tsx-web/remap/@preact/signals/utils" {
  export * from "@preact/signals/utils";
}
