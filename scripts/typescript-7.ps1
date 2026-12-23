# @project-metadata
# @path ./scripts/typescript-7.ps1
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description Pobiera tsc/tsgo z TypeScript 7 (jeden plik wykonywalny, bez npm) i ustawia zmienną TSGO.

$meta = Invoke-RestMethod https://registry.npmjs.org/typescript/latest
# if ($meta.version -notlike '7.*') { throw "typescript@latest to $($meta.version), a potrzebny jest 7.x" }
if ([version]($meta.version -replace '[-+].*$', '') -lt [version]'7.1.0') { throw "typescript@latest to $($meta.version), a potrzebny jest >= 7.1.0" }
$pkg = $meta.optionalDependencies.PSObject.Properties.Name | Where-Object { $_ -like '*win32-x64' }
$tarball = (Invoke-RestMethod "https://registry.npmjs.org/$($pkg -replace '/', '%2f')/$($meta.version)").dist.tarball
$dir = "$env:LOCALAPPDATA\ts7"
New-Item -ItemType Directory -Force $dir | Out-Null
Invoke-WebRequest $tarball -OutFile "$dir\ts7.tgz"
tar -xzf "$dir\ts7.tgz" -C $dir
$tsc = Get-ChildItem $dir -Recurse -Include tsc.exe, tsgo.exe | Select-Object -First 1 -ExpandProperty FullName
& $tsc --version
[Environment]::SetEnvironmentVariable('TSGO', $tsc, 'User')