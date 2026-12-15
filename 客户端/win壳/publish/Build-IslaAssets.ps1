[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$winRoot = Split-Path $PSScriptRoot -Parent
$clientRoot = Split-Path $winRoot -Parent
$spaRoot = Join-Path $clientRoot "官方UI"
$spaDist = Join-Path $spaRoot "dist"
$assetsOut = Join-Path $winRoot "assets"
$themeManifest = Join-Path $winRoot "assets-source/themes/isla/manifest.json"
$work = Join-Path ([IO.Path]::GetTempPath()) ("isla-assets-" + [Guid]::NewGuid())

function Write-StandardZip([string]$source, [string]$destination) {
    Remove-Item $destination -Force -ErrorAction SilentlyContinue
    [IO.Compression.ZipFile]::CreateFromDirectory($source, $destination, [IO.Compression.CompressionLevel]::Optimal, $false)

    # VpnHood opens these assets through .NET ZipArchive, which requires a conventional ZIP
    # starting at byte zero. Opening it here rejects a malformed archive before it reaches users.
    $archive = [IO.Compression.ZipFile]::OpenRead($destination)
    try {
        if ($archive.Entries.Count -eq 0) { throw "Archive is empty: $destination" }
    }
    finally { $archive.Dispose() }
}

function Ensure-SpaDist {
    if (Test-Path (Join-Path $spaDist "index.html")) {
        return
    }
    Push-Location $spaRoot
    try {
        if (-not (Test-Path (Join-Path $spaRoot "node_modules"))) {
            npm ci --no-audit --no-fund
            if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE" }
        }
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "npm run build failed with exit code $LASTEXITCODE" }
    }
    finally {
        Pop-Location
    }
    if (-not (Test-Path (Join-Path $spaDist "index.html"))) {
        throw "SPA build did not produce index.html in $spaDist"
    }
}

try {
    Ensure-SpaDist

    $uiStage = Join-Path $work "ui"
    $webStage = Join-Path $work "web-root"
    New-Item -ItemType Directory -Force -Path (Join-Path $uiStage 'assets'), (Join-Path $uiStage 'themes/isla'), (Join-Path $uiStage 'content'), $webStage, $assetsOut | Out-Null

    # Copy Isla icon and theme/consent metadata into ui.zip
    $iconSrc = Join-Path $spaRoot "public/isla-icon.png"
    if (Test-Path $iconSrc) {
        Copy-Item $iconSrc (Join-Path $uiStage 'assets/icon.png') -Force
    }
    Copy-Item $themeManifest (Join-Path $uiStage 'themes/isla/manifest.json') -Force
    Copy-Item (Join-Path $winRoot 'assets-source/content/*') (Join-Path $uiStage 'content') -Recurse -Force

    # Copy compiled official SPA dist into web-root
    Copy-Item (Join-Path $spaDist '*') $webStage -Recurse -Force

    Write-StandardZip $uiStage (Join-Path $assetsOut "ui.zip")
    Write-StandardZip $webStage (Join-Path $assetsOut "web-root-windows.zip")
    Write-StandardZip $webStage (Join-Path $assetsOut "web-root-android.zip")
}
finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "已从 官方UI/dist 更新 assets\ui.zip、assets\web-root-windows.zip 与 assets\web-root-android.zip。"
