/**
 * @project-metadata
 * @path ./core/paths/import-file.ts
 * @module core/paths/import-file
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Wczytuje moduł projektu (strony, ramy, części) spod adresu file://.
 */

/**
 * Wczytuje moduł projektu (strony, ramy, części) spod adresu file://…
 *
 * Adres idzie do `import()` jako gotowy napis (`URL.href`), a nie jako szablon `file://${…}`. Z szablonem
 * paczka pobrana z JSR szukała na Windows strony pod https://jsr.io//A:/…/index.tsx zamiast w projekcie;
 * lokalnie (paczka przez `links`) działało, więc testy tego nie złapały.
 *
 * `deno publish` ostrzega tu, że import jest „nieanalizowalny”. Tak ma być: pełny adres file:// nie potrzebuje
 * mapy importów, więc działa tak samo z JSR, jak z dysku.
 */
export function importFile<T>( file: URL ): Promise<T> {
	return import( file.href );
}
