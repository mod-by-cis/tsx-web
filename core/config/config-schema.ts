/**
 * @project-metadata
 * @path ./core/config/config-schema.ts
 * @module core/config/config-schema
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description JSON Schema pliku ConfigTSXWEB.toml dla edytora (podpowiedzi kluczy, opisy, sprawdzanie), budowany z definicji w project.ts.
 */

/**
 * Schemat dla edytora: rozszerzenia TOML w VS Code (Even Better TOML / Taplo, Tombi) czytają JSON Schema
 * wskazany pierwszą linią pliku: `#:schema ./types/ConfigTSXWEB.schema.json`.
 *
 * Wartości domyślne i dozwolone wartości pochodzą z kodu silnika (DEFAULT_CONFIG, WARN_ONLY, LOADER_NAMES),
 * a opis każdego klucza wymusza typ `KeyDocs`: nowy klucz w `Config` bez opisu tutaj to błąd kompilacji.
 * Kopia w paczce (templates/types/ConfigTSXWEB.schema.json) musi być równa wynikowi `configSchemaText()`;
 * pilnuje tego scripts/config-schema.ts w strażniku commitów.
 */
import { LOADER_NAMES } from "../../infra/deno/syntax/select.ts";
import { type Config, CONFIG_FILE, DEFAULT_CONFIG, GUIDE_BAR_AXES, WARN_ONLY } from "./project.ts";

/** Nazwa pliku schematu w types/ projektu i w templates/types/ paczki. */
export const CONFIG_SCHEMA_FILE = "ConfigTSXWEB.schema.json";

/** Opis każdego klucza ConfigTSXWEB.toml (i kluczy sekcji [dev]) — tekst podpowiedzi w edytorze. */
type KeyDocs = { readonly [K in keyof Config]: string } & { readonly dev_keys: { readonly [K in keyof Config["dev"]]-?: string } };

const DOCS: KeyDocs = {
	lang: 'Język strony: <html lang="…">, np. "pl", "en-GB".',
	title: "Tytuł (<title>) strony, która nie eksportuje własnego `title`.",
	"browser-imports": "Biblioteki z deno.json(c) dostępne w przeglądarce, czyli w ożywianych komponentach (*.hydration.tsx).",
	loader: 'Transpilator TS/TSX → JS dla przeglądarki. "loader without node": natywny TypeScript >= 7.1.0, bez Node (Deno i Ende).',
	CssDisabledNormalize: "true wyłącza core/page/normalize.css (warstwa reset): ujednolicenie różnic między przeglądarkami.",
	CssDisabledHardReset: "true wyłącza core/page/reset.css (warstwa reset): pełne zerowanie stylów przeglądarki.",
	GuideBarAxis: 'Układ nawigacji: "Row" — belki u góry strony; "Col" — kolumna z lewej, otwierana przyciskiem w prawym górnym rogu (obok przełącznika motywu).',
	GuideBarColPinned:
		'Przy GuideBarAxis = "Col": true — kolumna przypięta na starcie (widoczna stale, obok treści). Pinezka w kolumnie przełącza to w przeglądarce i zapamiętuje wybór.',
	StickyHeadings: "true: nagłówki Section zostają u góry przy przewijaniu, dopóki trwa ich sekcja; pojedynczą sekcję wyłącza atrybut stickyDisabled.",
	dev: "Ustawienia działające tylko w `deno task dev`.",
	dev_keys: {
		"warn-only": "Sprawdzenia, które w dev dają ostrzeżenie zamiast zatrzymać serwer (start, ghpages i doctor dalej się na nich zatrzymują).",
		loader: 'Tymczasowy loader tylko dla dev, do testów; "@deno/loader with node:fs" używa modułów node:* wbudowanych w Deno i nie działa w Ende.',
	},
};

/** JSON Schema (draft-07) pliku ConfigTSXWEB.toml. Nieznany klucz jest błędem — tak samo jak przy starcie serwera. */
export function configSchema(): Readonly<Record<string, unknown>> {
	const loader = { type: "string", enum: LOADER_NAMES };
	return {
		$schema: "http://json-schema.org/draft-07/schema#",
		title: CONFIG_FILE,
		description: "Ustawienia silnika tsx-web w katalogu projektu. Plik i każdy jego klucz są opcjonalne.",
		type: "object",
		additionalProperties: false,
		properties: {
			lang: { type: "string", description: DOCS.lang, default: DEFAULT_CONFIG.lang, examples: [ "pl", "en-GB" ] },
			title: { type: "string", description: DOCS.title, default: DEFAULT_CONFIG.title },
			"browser-imports": {
				type: "array",
				description: DOCS["browser-imports"],
				items: { type: "string" },
				uniqueItems: true,
				default: DEFAULT_CONFIG["browser-imports"],
			},
			loader: { ...loader, description: DOCS.loader, default: DEFAULT_CONFIG.loader },
			CssDisabledNormalize: { type: "boolean", description: DOCS.CssDisabledNormalize, default: DEFAULT_CONFIG.CssDisabledNormalize },
			CssDisabledHardReset: { type: "boolean", description: DOCS.CssDisabledHardReset, default: DEFAULT_CONFIG.CssDisabledHardReset },
			GuideBarAxis: { type: "string", enum: GUIDE_BAR_AXES, description: DOCS.GuideBarAxis, default: DEFAULT_CONFIG.GuideBarAxis },
			GuideBarColPinned: { type: "boolean", description: DOCS.GuideBarColPinned, default: DEFAULT_CONFIG.GuideBarColPinned },
			StickyHeadings: { type: "boolean", description: DOCS.StickyHeadings, default: DEFAULT_CONFIG.StickyHeadings },
			dev: {
				type: "object",
				description: DOCS.dev,
				additionalProperties: false,
				properties: {
					"warn-only": {
						type: "array",
						description: DOCS.dev_keys["warn-only"],
						items: { type: "string", enum: WARN_ONLY },
						uniqueItems: true,
						default: DEFAULT_CONFIG.dev["warn-only"],
					},
					loader: { ...loader, description: DOCS.dev_keys.loader },
				},
			},
		},
	};
}

/** Treść pliku schematu: JSON z tabulatorami i nową linią na końcu. */
export const configSchemaText = (): string => `${JSON.stringify( configSchema(), null, "\t" )}\n`;
