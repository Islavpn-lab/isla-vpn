[CmdletBinding()]
param(
    [ValidateSet("all", "publish", "package")]
    [string]$Stage = "all",
    # Required only while wrapping the installer, because the official updater needs a public feed URL.
    [string]$RepoUrl = "",
    [string]$Version = ""
)

$ErrorActionPreference = "Stop"
$projectDir = Split-Path $PSScriptRoot -Parent
$projectFile = Join-Path $projectDir "Isla.csproj"
$vendorDir = Join-Path $PSScriptRoot "vendor\vpnhood-v9.1.893\win"
$publishDir = Join-Path $projectDir "bin\Publish-web"
$launchersDir = Join-Path $projectDir "bin\Publish-web-root"
$distDir = Join-Path $projectDir "dist"

function Get-MakeNsis {
    $command = Get-Command "makensis.exe" -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    foreach ($candidate in @("${env:ProgramFiles(x86)}\NSIS\makensis.exe", "$env:ProgramFiles\NSIS\makensis.exe")) {
        if (Test-Path $candidate) { return $candidate }
    }
    throw "找不到 makensis.exe。请先运行 publish\\Bootstrap-Windows.ps1。"
}

if (-not $Version) {
    [xml]$project = Get-Content $projectFile
    $Version = $project.Project.PropertyGroup | Where-Object Version | Select-Object -First 1 -ExpandProperty Version
}
if (-not $Version) { throw "无法从 Isla.csproj 读取版本号。" }

if ($Stage -in @("all", "publish")) {
    Remove-Item $launchersDir -Force -Recurse -ErrorAction SilentlyContinue
    dotnet publish $projectFile --configuration Release --runtime win-x64 --self-contained `
        --output $publishDir "/p:Version=$Version" "/p:VhRootLaunchersDir=$launchersDir"
    if ($LASTEXITCODE -ne 0) { throw "dotnet publish 失败（退出码 $LASTEXITCODE）。" }
}

if ($Stage -in @("all", "package")) {
    if (-not $RepoUrl) {
        throw "打包需要 -RepoUrl https://github.com/<owner>/<repo>，用于官方更新 feed；发布阶段不需要它。"
    }
    if (-not (Test-Path $publishDir) -or -not (Test-Path $launchersDir)) {
        throw "缺少发布输出。先运行 .\\build.ps1 -Stage publish。"
    }
    if (-not (Test-Path (Join-Path $vendorDir "install-client.nsi"))) {
        throw "缺少固定版本的官方 NSIS 脚本。运行 publish\\Sync-OfficialPackaging.ps1。"
    }

    New-Item -ItemType Directory -Force -Path $distDir | Out-Null
    $feedFile = Join-Path $distDir "Isla-win-x64.json"
    $setupFile = Join-Path $distDir "Isla-win-x64.exe"
    $releaseTag = "v$Version"
    @{
        Version = $Version
        UpdateInfoUrl = "$RepoUrl/releases/latest/download/Isla-win-x64.json"
        PackageUrl = "$RepoUrl/releases/download/$releaseTag/Isla-win-x64.exe"
        InstallationPageUrl = "$RepoUrl/releases/latest"
        ReleaseDate = (Get-Date).ToUniversalTime().ToString("o")
        DeprecatedVersion = ""
        NotificationDelay = 0
        ExeFile = "Isla.exe"
        CommandFile = "isla-cli.exe"
    } | ConvertTo-Json | Set-Content -Encoding Ascii $feedFile

    $makensis = Get-MakeNsis
    $defines = @(
        "/DPRODUCT_NAME=Isla vpn",
        "/DINSTANCE_NAME=Isla",
        "/DCOMMAND_NAME=isla-cli",
        "/DUPDATER_NAME=vhupdate",
        "/DVERSION=$Version",
        "/DVERSION4=$Version.0",
        "/DCOMPANY=Isla",
        "/DCOPYRIGHT=Copyright © Isla",
        "/DICON=$((Resolve-Path (Join-Path $projectDir 'Resources\\Isla.ico')).Path)",
        "/DSOURCE_DIR=$((Resolve-Path $publishDir).Path)",
        "/DLAUNCHERS_DIR=$((Resolve-Path $launchersDir).Path)",
        "/DPUBLISH_INFO_FILE=$((Resolve-Path $feedFile).Path)",
        "/DOUTPUT_FILE=$([IO.Path]::GetFullPath($setupFile))"
    )
    & $makensis /V2 /WX @defines (Join-Path $vendorDir "install-client.nsi")
    if ($LASTEXITCODE -ne 0) { throw "makensis 失败（退出码 $LASTEXITCODE）。" }
    Write-Host "已生成：$setupFile 和 $feedFile"
    Write-Warning "安装包尚未签名；接入 Azure Trusted Signing 或代码签名证书后，再在 CI 中增加签名步骤。"
}
