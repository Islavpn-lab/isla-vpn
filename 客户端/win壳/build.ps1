param(
    [ValidateSet("all", "publish", "package")]
    [string]$Stage = "publish",
    [string]$RepoUrl = ""
)

$ErrorActionPreference = "Stop"
& "$PSScriptRoot\publish\Build-IslaAssets.ps1"
& "$PSScriptRoot\publish\Publish-Isla.ps1" -Stage $Stage -RepoUrl $RepoUrl
