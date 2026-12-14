[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$tag = "v9.1.893"
$base = "https://raw.githubusercontent.com/vpnhood/VpnHood/$tag/pub/lib/vh-installer/win"
$destination = Join-Path $PSScriptRoot "vendor\vpnhood-v9.1.893\win"
$files = @(
    "install-client.nsi", "install-client-close.ps1", "install-client-kill-switch-off.ps1",
    "install-client-task.ps1", "install-client-updater.ps1", "install.ps1", "uninstall.ps1",
    "updater.ps1", "vhlauncher.ps1"
)

New-Item -ItemType Directory -Force -Path $destination | Out-Null
foreach ($file in $files) {
    Invoke-WebRequest -UseBasicParsing -Uri "$base/$file" -OutFile (Join-Path $destination $file)
}
Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/vpnhood/VpnHood/$tag/LICENSE" `
    -OutFile (Join-Path (Split-Path $destination -Parent) "LICENSE")

@"
Official VpnHood installer and updater scripts
Source: https://github.com/vpnhood/VpnHood/tree/$tag/pub/lib/vh-installer/win
Version: $tag
License: GNU Lesser General Public License v2.1
"@ | Set-Content -Encoding utf8 (Join-Path (Split-Path $destination -Parent) "NOTICE.txt")

Write-Host "已同步 VpnHood $tag 的官方 Windows 安装/更新脚本。"
