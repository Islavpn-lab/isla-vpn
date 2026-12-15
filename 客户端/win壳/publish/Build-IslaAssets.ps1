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

function Stage-WebRoot([string]$destination) {
    New-Item -ItemType Directory -Force -Path (Join-Path $destination 'legal') | Out-Null
    Get-ChildItem $frontend -File | Where-Object { $_.Extension -in ".html", ".css", ".js" } |
        Copy-Item -Destination $destination -Force
    Copy-Item (Join-Path $frontend 'legal/*') (Join-Path $destination 'legal') -Recurse -Force
}

function Remove-MobileStyles([string]$stylesheet) {
    $css = Get-Content -Raw $stylesheet
    $mobileStart = $css.IndexOf('/* ---------- 手机端（<700px） ---------- */')
    if ($mobileStart -lt 0) { throw "Cannot find the mobile style boundary in $stylesheet." }
    Set-Content -Path $stylesheet -Value ($css.Substring(0, $mobileStart).TrimEnd() + "`n") -NoNewline -Encoding utf8
}

try {
    $uiStage = Join-Path $work "ui"
    $windowsWebStage = Join-Path $work "web-windows"
    $androidWebStage = Join-Path $work "web-android"
    New-Item -ItemType Directory -Force -Path (Join-Path $uiStage 'assets'), (Join-Path $uiStage 'themes/isla'), (Join-Path $uiStage 'content'), $assetsOut | Out-Null
    Copy-Item (Join-Path $frontend 'assets/*') (Join-Path $uiStage 'assets') -Recurse -Force
    Copy-Item $themeManifest (Join-Path $uiStage 'themes/isla/manifest.json') -Force
    Copy-Item (Join-Path $winRoot 'assets-source/content/*') (Join-Path $uiStage 'content') -Recurse -Force
    Stage-WebRoot $windowsWebStage
    Stage-WebRoot $androidWebStage
    # Windows has a fixed desktop minimum size. Do not ship the white mobile layout in its package.
    Remove-MobileStyles (Join-Path $windowsWebStage 'styles.css')
    Write-StandardZip $uiStage (Join-Path $assetsOut "ui.zip")
    Write-StandardZip $windowsWebStage (Join-Path $assetsOut "web-root-windows.zip")
    Write-StandardZip $androidWebStage (Join-Path $assetsOut "web-root-android.zip")
}
finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "已更新 assets\ui.zip、assets\web-root-windows.zip 与 assets\web-root-android.zip。"
