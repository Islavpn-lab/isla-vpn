# Isla Windows 发布

`Isla.csproj` 是官方 VpnHood Windows desktop host；`VpnHost/` 是官方 TUN 引擎进程。没有 Python 守护进程、28900 API 或自定义 VPN 桥。

在 Windows 构建机上：

```powershell
Set-ExecutionPolicy Bypass -Scope Process
.\publish\Bootstrap-Windows.ps1
.\publish\Sync-OfficialPackaging.ps1
.\publish\Build-IslaAssets.ps1
.\build.ps1 -Stage publish
```

拿到 GitHub 仓库地址后，包装安装包和更新 feed：

```powershell
.\build.ps1 -Stage package -RepoUrl https://github.com/<owner>/<repo>
```

输出是 `dist\Isla-win-x64.exe` 和 `dist\Isla-win-x64.json`。上传到 tag `v<Version>` 的 GitHub Release；每次发版只把 `Isla.csproj` 中的 `Version` 第三位递增，再重复上述命令。

`vendor/` 的安装和更新脚本由 `Sync-OfficialPackaging.ps1` 从固定 VpnHood tag 下载，保留其 LGPL-2.1 版权与许可说明。发布脚本不会读取、写入或打印 access key、token、私钥或签名凭据。
