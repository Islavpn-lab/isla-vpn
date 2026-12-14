[CmdletBinding()]
param(
    [ValidateSet('Debug', 'Release')]
    [string]$Configuration = 'Debug',
    [string]$Output = 'dist'
)

$ErrorActionPreference = 'Stop'
$androidRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$windowsRoot = Join-Path $androidRoot '..\win壳'

# This is the common source of stamped ui.zip and web-root.zip for both desktop and Android.
& (Join-Path $windowsRoot 'publish\Build-IslaAssets.ps1')

$project = Join-Path $androidRoot 'Isla.Android.csproj'
$version = ([xml](Get-Content (Join-Path $windowsRoot 'Isla.csproj'))).Project.PropertyGroup.Version |
    Where-Object { $_ } | Select-Object -First 1
if (-not $version) { throw 'Could not read the Windows Version property.' }

if ($Configuration -eq 'Release' -and -not $env:ISLA_ANDROID_KEYSTORE) {
    throw 'Release signing is intentionally not configured. Set signing inputs outside the repository before making a release APK.'
}

$outputPath = Join-Path $androidRoot $Output
dotnet publish $project -c $Configuration -o $outputPath "-p:ApplicationDisplayVersion=$version"
if ($LASTEXITCODE -ne 0) { throw "Android $Configuration build failed." }

Write-Host "Android $Configuration output: $outputPath"
