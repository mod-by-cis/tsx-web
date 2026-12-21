/**
 * @project-metadata
 * @path ./cli/deno-new/cli/jobs/init/run.ts
 * @module cli/deno-new/cli/jobs/init/run
 * @author Jan Roman Cisowski
 * @see https://orcid.org/0009-0009-2907-3792
 * @see https://github.com/mod-by-cis/tsx-web
 * @description ...
 */

import type { CommandHandler } from "../../config/config-run.ts";
import { SubInitFlag } from "../../config/config-reg.ts";
import { cliArgs, pickedFlags, printDryRun, stringOption } from "../shared.ts";

export const runInitJob: CommandHandler = async ( prepared ) => {
	const flags = pickedFlags( prepared );
	const pageName = stringOption( prepared, "target" ) ?? cliArgs( prepared )[0] ?? "index";
	const repoName = stringOption( prepared, SubInitFlag.RepoName );
	const pageLang = stringOption( prepared, SubInitFlag.PageLang ) ?? "en-GB";

	const plan = {
		pageName,
		repoName,
		pageLang,
		vscodeExtensions: flags.has( SubInitFlag.NoTipVsCode ),
		types: flags.has( SubInitFlag.NoTypes ),
		git: flags.has( SubInitFlag.NoGit ),
		gitAttributes: flags.has( SubInitFlag.NoGitAttr ),
		gitIgnore: flags.has( SubInitFlag.NoGitIgnore ),
		gitHooks: flags.has( SubInitFlag.NoGitHookPreCommit ),
		vendor: flags.has( SubInitFlag.KeepVendor ),
	};

	if ( prepared.dryRun ) {
		printDryRun( "init", prepared, plan );
		return;
	}
	const targetDir = repoName ? `${Deno.cwd()}/${repoName}` : Deno.cwd();
	await Deno.mkdir( `${targetDir}/web/routes`, { recursive: true } );
	await Deno.mkdir( `${targetDir}/web/assets`, { recursive: true } );
	console.log(
		`init: przygotowano strukturę w ${targetDir} (${pageLang}, start=${pageName}).`,
	);
};
