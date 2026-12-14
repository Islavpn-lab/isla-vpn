[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw "需要 Windows App Installer（winget）来安装 .NET SDK 和 NSIS。"
}

# Windows build host only. This script never handles access keys, tokens or signing credentials.
winget install --exact --id Microsoft.DotNet.SDK.11 --accept-package-agreements --accept-source-agreements
winget install --exact --id NSIS.NSIS --accept-package-agreements --accept-source-agreements

Write-Host "准备完成。重新打开 PowerShell 后运行 .\\build.ps1 -Stage publish。"
