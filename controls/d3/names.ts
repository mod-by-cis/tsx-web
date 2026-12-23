/**
 * @project-metadata
 * @path ./controls/d3/names.ts
 * @module controls/d3/names
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Nazwy nastaw widoku 3D: osie axver, axhor, axper i działania rot, mov, pov.
 */

/**
 * Osie widoku 3D. Są osiami ekranu, nie modelu: zawsze ustawione do ekranu, także po obrocie.
 * - `axver` (axis vertical) — oś pionowa ekranu przez środek sceny;
 * - `axhor` (axis horizontal) — oś pozioma ekranu przez środek sceny;
 * - `axper` (axis perspective) — oś od oka w głąb ekranu, do środka sceny.
 *
 * Działania:
 * - `rot_` (rotation) — obrót wokół osi, w stopniach;
 * - `mov_` (movement) — przesunięcie wzdłuż osi; `mov_axper` to zbliżanie się i oddalanie;
 * - `pov_` (point of view) — siła perspektywy, tylko `pov_axper` (kąt widzenia w stopniach).
 *
 * @module
 */

/** Oś widoku 3D. */
export type Axis3 = "axver" | "axhor" | "axper";

/** Nastawa widoku 3D. */
export type Control3Key = `rot_${Axis3}` | `mov_${Axis3}` | "pov_axper";

/** Wszystkie nastawy, w kolejności paska kamery. */
export const CONTROL3_KEYS: readonly Control3Key[] = [ "rot_axver", "rot_axhor", "rot_axper", "mov_axver", "mov_axhor", "mov_axper", "pov_axper" ];

/**
 * Wartości nastaw:
 * - `rot_*` — suma obrotów od ostatniego resetu, w stopniach, od -180 do 180;
 * - `mov_axver`, `mov_axhor` — przesunięcie widoku w jednostkach sceny;
 * - `mov_axper` — bliskość: 1 to odległość początkowa, 2 dwa razy bliżej;
 * - `pov_axper` — kąt widzenia w stopniach.
 */
export type Reading3 = Readonly<Record<Control3Key, number>>;

/** Granice: bliskość `mov_axper` i kąt widzenia `pov_axper` (mały kąt — prawie bez perspektywy). */
export const LIMITS3 = { mov_axper: [ 0.125, 8 ], pov_axper: [ 1, 100 ] } as const satisfies Partial<Record<Control3Key, readonly [ number, number ]>>;
