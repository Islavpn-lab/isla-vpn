[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$winRoot = Split-Path $PSScriptRoot -Parent
$frontend = Join-Path (Split-Path $winRoot -Parent) "前端"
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

try {
    $uiStage = Join-Path $work "ui"
    $webStage = Join-Path $work "web"
    New-Item -ItemType Directory -Force -Path (Join-Path $uiStage 'assets'), (Join-Path $uiStage 'themes/isla'), (Join-Path $uiStage 'content'), (Join-Path $webStage 'legal'), $assetsOut | Out-Null
    Copy-Item (Join-Path $frontend 'assets/*') (Join-Path $uiStage 'assets') -Recurse -Force
    Copy-Item $themeManifest (Join-Path $uiStage 'themes/isla/manifest.json') -Force
    Copy-Item (Join-Path $winRoot 'assets-source/content/*') (Join-Path $uiStage 'content') -Recurse -Force
    Get-ChildItem $frontend -File | Where-Object { $_.Extension -in ".html", ".css", ".js" } |
        Copy-Item -Destination $webStage -Force
    Copy-Item (Join-Path $frontend 'legal/*') (Join-Path $webStage 'legal') -Recurse -Force
    Write-StandardZip $uiStage (Join-Path $assetsOut "ui.zip")
    Write-StandardZip $webStage (Join-Path $assetsOut "web-root.zip")
}
finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "已更新 assets\ui.zip 与 assets\web-root.zip。"
