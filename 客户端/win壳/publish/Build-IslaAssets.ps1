[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

$winRoot = Split-Path $PSScriptRoot -Parent
$frontend = Join-Path (Split-Path $winRoot -Parent) "前端"
$assetsOut = Join-Path $winRoot "assets"
$themeManifest = Join-Path $winRoot "assets-source/themes/isla/manifest.json"
$work = Join-Path ([IO.Path]::GetTempPath()) ("isla-assets-" + [Guid]::NewGuid())

function Write-StampedZip([string]$source, [string]$destination) {
    $raw = "$destination.raw.zip"
    Remove-Item $raw -Force -ErrorAction SilentlyContinue
    [IO.Compression.ZipFile]::CreateFromDirectory($source, $raw, [IO.Compression.CompressionLevel]::Optimal, $false)
    $header = [Text.Encoding]::ASCII.GetBytes(("VHSTAMP:{0:X16}`n" -f [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()))
    $output = [IO.File]::Open($destination, [IO.FileMode]::Create, [IO.FileAccess]::Write)
    try {
        $output.Write($header, 0, $header.Length)
        $input = [IO.File]::OpenRead($raw)
        try { $input.CopyTo($output) } finally { $input.Dispose() }
    }
    finally { $output.Dispose(); Remove-Item $raw -Force -ErrorAction SilentlyContinue }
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
    Write-StampedZip $uiStage (Join-Path $assetsOut "ui.zip")
    Write-StampedZip $webStage (Join-Path $assetsOut "web-root.zip")
}
finally {
    Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "已更新 assets\ui.zip 与 assets\web-root.zip。"
