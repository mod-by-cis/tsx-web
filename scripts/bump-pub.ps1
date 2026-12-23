#Requires -Version 7.0
# @project-metadata
# @path ./scripts/bump-pub.ps1
# @author Jan Roman Cisowski
# @see https://orcid.org/0009-0009-2907-3792
# @see https://github.com/mod-by-cis/tsx-web
# @description PowerShell: podnosi wersję w deno.jsonc według grupy (X.Y.Z, alpha, beta, rc) i sprawdza stan przed publikacją.

param(
	[ValidateSet('bump', 'next', 'check')]
	[string]$Action = 'bump',
	[switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Invoke-Native {
	param(
		[Parameter(Mandatory)][string]$Command,
		[string[]]$Arguments = @()
	)
	& $Command @Arguments
	if ($LASTEXITCODE -ne 0) {
		throw "Polecenie '$Command $($Arguments -join ' ')' zakończyło się kodem $LASTEXITCODE."
	}
}

function Get-JsoncVersionToken {
	param([Parameter(Mandatory)][string]$Raw)

	$tokens = [System.Collections.Generic.List[object]]::new()
	$len = $Raw.Length
	$i = 0

	while ($i -lt $len) {
		$ch = $Raw[$i]
		if ($ch -eq ' ' -or $ch -eq "`t" -or $ch -eq "`r" -or $ch -eq "`n") {
			$i++
			continue
		}
		if ($ch -eq '/' -and ($i + 1) -lt $len -and $Raw[$i + 1] -eq '/') {
			$nl = $Raw.IndexOf("`n", $i + 2)
			$i = if ($nl -eq -1) { $len } else { $nl + 1 }
			continue
		}
		if ($ch -eq '/' -and ($i + 1) -lt $len -and $Raw[$i + 1] -eq '*') {
			$end = $Raw.IndexOf('*/', $i + 2)
			if ($end -eq -1) { throw 'Niedomknięty komentarz blokowy /* ... */ w JSONC.' }
			$i = $end + 2
			continue
		}
		if ($ch -eq '"') {
			$j = $i + 1
			while ($j -lt $len) {
				$c = $Raw[$j]
				if ($c -eq '\') {
					$j += 2
					continue
				}
				if ($c -eq '"') { break }
				$j++
			}
			if ($j -ge $len) { throw 'Niedomknięty napis w JSONC.' }
			$endPos = $j + 1
			$literal = $Raw.Substring($i, $endPos - $i)
			$val = [string](ConvertFrom-Json -InputObject $literal)
			$tokens.Add([PSCustomObject]@{ Kind = 'string'; Value = $val; Start = $i; End = $endPos })
			$i = $endPos
			continue
		}
		if ($ch -eq '{' -or $ch -eq '}' -or $ch -eq '[' -or $ch -eq ']' -or $ch -eq ':' -or $ch -eq ',') {
			$tokens.Add([PSCustomObject]@{ Kind = [string]$ch; Value = $null; Start = $i; End = $i + 1 })
			$i++
			continue
		}
		$j = $i
		while ($j -lt $len -and $Raw[$j] -notmatch '[\s{}\[\]:,"/]') { $j++ }
		if ($j -eq $i) { throw "Nieoczekiwany znak '$ch' na pozycji $i w JSONC." }
		$tokens.Add([PSCustomObject]@{ Kind = 'atom'; Value = $null; Start = $i; End = $j })
		$i = $j
	}

	if ($tokens.Count -eq 0 -or $tokens[0].Kind -cne '{') {
		throw 'Plik konfiguracyjny nie zaczyna się od obiektu { ... }.'
	}

	$found = $null
	$idx = 1
	while ($idx -lt $tokens.Count) {
		$tok = $tokens[$idx]
		if ($tok.Kind -ceq '}') { break }
		if ($tok.Kind -cne 'string' -or ($idx + 1) -ge $tokens.Count -or $tokens[$idx + 1].Kind -cne ':') {
			throw 'Nieprawidłowa składnia na poziomie głównym JSONC.'
		}
		$key = $tok.Value
		$valIdx = $idx + 2
		if ($valIdx -ge $tokens.Count) { throw "Brak wartości dla klucza '$key'." }
		$valTok = $tokens[$valIdx]

		if ($key -ceq 'version') {
			if ($valTok.Kind -cne 'string') { throw "Pole 'version' musi być napisem." }
			if ($null -ne $found) { throw "Zduplikowane pole 'version' w pliku." }
			$found = $valTok
		}

		$idx = $valIdx
		if ($valTok.Kind -ceq '{' -or $valTok.Kind -ceq '[') {
			$depth = 1
			$idx++
			while ($idx -lt $tokens.Count -and $depth -gt 0) {
				$k = $tokens[$idx].Kind
				if ($k -ceq '{' -or $k -ceq '[') { $depth++ }
				elseif ($k -ceq '}' -or $k -ceq ']') { $depth-- }
				$idx++
			}
			if ($depth -ne 0) { throw 'Niedomknięty nawias w JSONC.' }
		} else {
			$idx++
		}
		if ($idx -lt $tokens.Count -and $tokens[$idx].Kind -ceq ',') { $idx++ }
	}

	if ($idx -ge $tokens.Count -or $tokens[$idx].Kind -cne '}') {
		throw 'Brak zamykającego } na końcu obiektu głównego w JSONC.'
	}
	if ($null -eq $found) { throw "Brak pola 'version' na poziomie głównym pliku." }
	return $found
}

if (Test-Path -LiteralPath 'deno.jsonc' -PathType Leaf) {
	$cfgFile = 'deno.jsonc'
} elseif (Test-Path -LiteralPath 'deno.json' -PathType Leaf) {
	$cfgFile = 'deno.json'
} else {
	throw 'Brak deno.jsonc ani deno.json w bieżącym katalogu.'
}

$fullCfgPath = (Resolve-Path -LiteralPath $cfgFile).Path
$origBytes = [System.IO.File]::ReadAllBytes($fullCfgPath)
$hasBom = ($origBytes.Length -ge 3 -and $origBytes[0] -eq 0xEF -and $origBytes[1] -eq 0xBB -and $origBytes[2] -eq 0xBF)
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$raw = if ($hasBom) {
	$utf8NoBom.GetString($origBytes, 3, $origBytes.Length - 3)
} else {
	$utf8NoBom.GetString($origBytes)
}

$verToken = Get-JsoncVersionToken -Raw $raw
$currentVer = $verToken.Value

if ($currentVer -cmatch '^([0-9]+)\.([0-9]+)\.([0-9]+)$') {
	$maj = $Matches[1]
	$min = $Matches[2]
	$nextPat = [long]$Matches[3] + 1
	$groupLabel = 'wydanie główne'
	$bumpVer = "$maj.$min.$nextPat"
	$nextVer = "$maj.$min.$nextPat-alpha.1"
} elseif ($currentVer -cmatch '^([0-9]+)\.([0-9]+)\.([0-9]+)-(alpha|beta|rc)\.([0-9]+)$') {
	$maj = $Matches[1]
	$min = $Matches[2]
	$pat = $Matches[3]
	$stage = $Matches[4]
	$nextNum = [long]$Matches[5] + 1
	$bumpVer = "$maj.$min.$pat-$stage.$nextNum"
	switch -CaseSensitive ($stage) {
		'alpha' {
			$groupLabel = 'wydanie koncepcyjne (duże zmiany)'
			$nextVer = "$maj.$min.$pat-beta.1"
		}
		'beta' {
			$groupLabel = 'wydanie wstępne'
			$nextVer = "$maj.$min.$pat-rc.1"
		}
		'rc' {
			$groupLabel = 'wydanie z szlifami i dokumentacją częściową'
			$nextVer = "$maj.$min.$pat"
		}
	}
} else {
	throw "Nieprawidłowy format wersji '$currentVer'. Oczekiwano: [0-9]+.[0-9]+.[0-9]+(-(?:alpha|beta|rc).[0-9]+)?"
}

Write-Host "Plik:    $cfgFile"
Write-Host "Wersja:  $currentVer ($groupLabel)"
Write-Host "bump ->  $bumpVer"
Write-Host "next ->  $nextVer"

if ($Action -eq 'check') { exit 0 }

$targetVer = if ($Action -eq 'next') { $nextVer } else { $bumpVer }

& git rev-parse --is-inside-work-tree *> $null
if ($LASTEXITCODE -ne 0) { throw 'To nie jest repozytorium Git.' }

$branch = (& git branch --show-current | Out-String).Trim()
if ($LASTEXITCODE -ne 0 -or $branch -cne 'main') {
	throw "Obecna gałąź to '$branch'. publish.yml wymaga, aby tag leżał na main."
}

& git rev-parse -q --verify "refs/tags/$targetVer" *> $null
if ($LASTEXITCODE -eq 0) { throw "Tag '$targetVer' już istnieje lokalnie." }

if ($DryRun) {
	Write-Host ""
	Write-Host "[dry-run] Plan dla $currentVer -> ${targetVer}:"
	Write-Host "  1. deno fmt"
	if (Test-Path -LiteralPath 'mod.ts' -PathType Leaf) {
		Write-Host "  2. deno check mod.ts"
	}
	Write-Host "  3. deno lint"
	Write-Host "  4. ${cfgFile}: version -> `"$targetVer`""
	Write-Host "  5. deno publish --dry-run --allow-dirty"
	Write-Host "  6. git add -A"
	Write-Host "  7. git commit --allow-empty -m `"$targetVer`""
	Write-Host "  8. git tag -a `"$targetVer`" -m `"$targetVer`""
	Write-Host "  9. git push --follow-tags origin `"$branch`""
	exit 0
}

Invoke-Native 'deno' @('fmt')
if (Test-Path -LiteralPath 'mod.ts' -PathType Leaf) {
	Invoke-Native 'deno' @('check', 'mod.ts')
}
Invoke-Native 'deno' @('lint')

$newRaw = $raw.Substring(0, $verToken.Start) + '"' + $targetVer + '"' + $raw.Substring($verToken.End)
$payload = $utf8NoBom.GetBytes($newRaw)
if ($hasBom) {
	$newBytes = [byte[]]::new(3 + $payload.Length)
	$newBytes[0] = 0xEF
	$newBytes[1] = 0xBB
	$newBytes[2] = 0xBF
	[System.Array]::Copy($payload, 0, $newBytes, 3, $payload.Length)
} else {
	$newBytes = $payload
}

$needRestore = $false
try {
	[System.IO.File]::WriteAllBytes($fullCfgPath, $newBytes)
	$needRestore = $true

	Invoke-Native 'deno' @('publish', '--dry-run', '--allow-dirty')

	Invoke-Native 'git' @('add', '-A')
	Invoke-Native 'git' @('commit', '--allow-empty', '-m', $targetVer)
	$needRestore = $false

	Invoke-Native 'git' @('tag', '-a', $targetVer, '-m', $targetVer)
	Invoke-Native 'git' @('push', '--follow-tags', 'origin', $branch)
} finally {
	if ($needRestore) {
		[System.IO.File]::WriteAllBytes($fullCfgPath, $origBytes)
		Write-Warning "Przywrócono $cfgFile do wersji $currentVer."
	}
}

Write-Host ""
Write-Host "Gotowe: wypchnięto commit i tag $targetVer na origin/$branch."