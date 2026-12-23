/**
 * @project-metadata
 * @path ./infra/deno/jobs/version.ts
 * @module infra/deno/jobs/version
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description Flaga -v / --version: wersja użytej paczki tsx-web, skąd pochodzi (dysk albo JSR) i commit (skrót, data, niezapisane zmiany).
 */

/**
 * Przy `links` w deno.jsonc projektu paczka bierze się z dysku, ale tylko wtedy, gdy jej wersja spełnia zakres z `jsr:@cis/tsx-web@^…`;
 * inaczej Deno cicho sięga do JSR. Dlatego wypis mówi wprost, skąd jest paczka, a dla dysku podaje commit — zmiany przy `links`
 * przychodzą częściej niż numery wersji.
 */
import { parse } from "@std/jsonc";
import { PACKAGE_ROOT } from "../runtime.ts";
import { Lang } from "../config/config-reg.ts";

/** [skrót commita, data commita (ISO), liczba plików ze zmianami niezapisanymi w commicie] albo null, gdy to nie repozytorium Git. */
type CommitInfo = readonly [ shortHash: string, date: string, changedFiles: number ] | null;

/** Wynik polecenia git w katalogu paczki albo null (brak Gita, brak repozytorium, błąd). */
async function git( directory: string, args: readonly string[] ): Promise<string | null> {
	try {
		const { success, stdout } = await new Deno.Command( "git", { args: [ "-C", directory, ...args ], stdout: "piped", stderr: "null" } ).output();
		return success ? new TextDecoder().decode( stdout ).trim() : null;
	} catch {
		return null;
	}
}

/** Commit paczki leżącej na dysku: skrót, data i liczba zmienionych plików śledzonych przez Git. */
async function commitInfo( directory: string ): Promise<CommitInfo> {
	const last = await git( directory, [ "log", "-1", "--format=%h%x09%cI" ] );
	if ( last === null || last === "" ) return null;
	const [ shortHash = "", date = "" ] = last.split( "\t" );
	const status = await git( directory, [ "status", "--porcelain", "--untracked-files=no" ] );
	const changedFiles = status === null || status === "" ? 0 : status.split( "\n" ).length;
	return [ shortHash, date, changedFiles ];
}

/** Wypisuje wersję paczki, jej źródło i (dla dysku) commit. */
export async function printVersion( lang: Lang ): Promise<void> {
	const t = ( en: string, pl: string ): string => lang === Lang.Pl ? pl : en;
	const config = parse( await ( await fetch( new URL( "deno.jsonc", PACKAGE_ROOT ) ) ).text() ) as { readonly version?: string };
	console.log( `tsx-web ${config.version ?? "?"}` );
	if ( PACKAGE_ROOT.protocol !== "file:" ) {
		console.log( `${t( "source: ", "źródło: " )}JSR ${PACKAGE_ROOT.href}` );
		return;
	}
	const directory = decodeURIComponent( PACKAGE_ROOT.pathname ).replace( /^\/([A-Za-z]:)/, "$1" );
	console.log( `${t( "source: disk ", "źródło: dysk " )}${directory}` );
	const commit = await commitInfo( directory );
	if ( commit === null ) {
		console.log( t( "commit: unknown (not a Git repository or no git)", "commit: nieznany (to nie repozytorium Git albo brak git)" ) );
		return;
	}
	const [ shortHash, date, changedFiles ] = commit;
	const changes = changedFiles === 0 ? "" : t( `, uncommitted changes in ${changedFiles} file(s)`, `, niezapisane zmiany w plikach: ${changedFiles}` );
	console.log( `commit: ${shortHash} (${date})${changes}` );
}
