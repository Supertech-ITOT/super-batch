$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$versionFile = Join-Path $root 'version.txt'
$compilerCandidates = @(
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe')
)
$compiler = $compilerCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $compiler) {
    throw 'ISCC.exe was not found. Install Inno Setup 6.'
}

$previousVersion = (Get-Content $versionFile -Raw).Trim()
$versionParts = $previousVersion.Split('.')
$nextVersion = '{0}.{1}.{2}' -f $versionParts[0], $versionParts[1], ([int]$versionParts[2] + 1)

Set-Content -Path $versionFile -Value $nextVersion -NoNewline

Push-Location $root
try {
    & $compiler "/DAppVersion=$nextVersion" 'setup.iss'
    if ($LASTEXITCODE -ne 0) {
        throw 'Compilation failed.'
    }
    Write-Host "Built version $nextVersion"
}
catch {
    Set-Content -Path $versionFile -Value $previousVersion -NoNewline
    throw
}
finally {
    Pop-Location
}
