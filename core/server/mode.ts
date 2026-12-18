// @project-metadata
// Path: core/server/mode.ts
// Author: Jan Roman Cisowski
// ORCID: https://orcid.org/0009-0009-2907-3792
// Repository: https://github.com/mod-by-cis/tsx-web

/**
 * Tryb pisania strony (`deno task dev`). Ustawia go mod.ts ze zmiennej RELOAD; silnik nie czyta zmiennych sam.
 * W tym trybie:
 *   - błąd przy starcie i przy rysowaniu strony pokazuje strona błędu (core/page/error-page.ts), a nie terminal i goły 500;
 *   - sprawdzenia z [dev] warn-only (core/config/project.ts) dają ostrzeżenie na pasku zamiast zatrzymać start;
 *   - ErrorBoundary pokazuje w miejscu komponentu czerwoną ramkę z błędem (core/page/error-boundary.ts);
 *   - błąd ożywiania pokazuje się w rogu strony (core/page/dev-notices.ts).
 * `start`, `ghpages`, `routes` i `doctor` działają zawsze ściśle.
 */
let dev = false;

export function setDevMode( on: boolean ): void {
	dev = on;
}

export const isDevMode = (): boolean => dev;
