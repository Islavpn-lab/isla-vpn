# Android 壳交接（2026-12-15）

## 目标与范围

目标是生成 Isla 的首个 Debug APK。Android 壳位于 `客户端/安卓壳/`，要求为：

- `net11.0-android37.0`，最低 API 24（Android 7.0）。
- 包名 `com.isla.vpn.android.web`。
- 使用官方 `VpnHood.AppHosting.WebView.Android`，不是 Avalonia UI；VPN 引擎和 Android VPN service 均使用官方包。
- 与 Windows 共用现有前端，页面通过官方本地 `/api` web host 运行。
- 不写入 access key、keystore、密码或 token。

## 已创建的工程文件

以下文件已经在工作区创建，但根 `.gitignore` 首行是 `*`，所以整个 `客户端/安卓壳/` 当前被忽略，`git status` 不会列出它们。提交前必须显式给该目录加白名单：

- `Isla.Android.csproj`
- `Directory.Build.props`
- `App.cs`
- `MainActivity.cs`
- `Properties/AndroidManifest.xml`
- `Resources/values/styles.xml`
- `Resources/xml/network_security_config.xml`
- `IslaAndroidAssets.targets`
- `build.ps1`
- `appsettings.json`
- `README.md`

当前设计：

- `App : AndroidWebViewApplication`；用 `AppInitParams` 启动官方 AppLogic。
- `MainActivity : AndroidWebViewMainActivity`；系统 WebView 最低版本设为 69。
- 引用官方 NuGet：`VpnHood.AppHosting.WebView.Android`、`VpnHood.AppLogic.App.Android`、`VpnHood.Core.Client.VpnServices.Host.Android`、`VpnHood.AppLogic.Api.WebHost`，版本都是 `9.1.893`。
- IP 资源包为 `VpnHood.Net.IpLocations.Assets.Ip2LocationLite 9.0.877`，与现有 Windows 壳一致；该资产包不存在 `9.1.893` 版本。
- `ui.zip`、`web-root-android.zip` 通过 `../win壳/publish/Build-IslaAssets.ps1` 重建后作为 Android assets 打入 APK；Windows 使用独立的 `web-root-windows.zip`。
- `ApplicationVersion=104`，显示版本 `0.1.4`；后续每版必须递增 versionCode。
- 存储目录固定为 `Isla`，第一版分发后不能更名。

## 共享资源当前状态

我运行过 `客户端/win壳/publish/Build-IslaAssets.ps1`，因此这两个已有文件当前被修改、未提交：

- `客户端/win壳/assets/ui.zip`
- `客户端/win壳/assets/web-root-android.zip`

它们是从当前前端和 `assets-source/content` 重新生成的；没有修改前端源码或 Windows C# 源码。下一位接手者应决定：保留并随 Android/Windows 资源发布提交，或按既有仓库策略重新生成后再提交。不要无意把它们还原成旧同意页资源。

## 本机工具链状态

已安装到本机专用位置（不在仓库）：

- .NET SDK：`/Users/mac/.local/share/isla-dotnet`，11.0.100。
- JDK：`/Users/mac/.local/share/isla-jdk17/Contents/Home`，Temurin 17。
- PowerShell：`/Users/mac/.local/share/isla-powershell/pwsh`。
- Android SDK：`/Users/mac/Library/Android/sdk`，包含 API 37.0、Build Tools 37.0.0、platform-tools/adb。
- `dotnet workload list` 当前显示 Android `37.2.65/11.0.100`。

当前没有 `dotnet workload install` 或 `sdkmanager` 后台进程。

## 当前阻塞状态

本机尚未生成 APK。最后一次本机构建报：

```text
NETSDK1147: To build this project, the following workloads must be installed: macos
```

这是本机 .NET workload resolver 状态不完整造成的；Android 项目本身不应需要 macOS workload。详见同目录 `错误记录-Android-构建.md`。

不要直接继续反复运行全量 `dotnet workload install android`：本机数据卷只余约 4.6 GB，之前它下载了大量非 Debug APK 所需的多架构/NativeAOT 组件并一度因空间不足回滚。

已新增 `.github/workflows/android-debug.yml`。该工作流在干净的 Ubuntu runner 上固定 .NET SDK `11.0.100`、Android workload set `11.0.101.1` 和 JDK 21，自动安装 API 37.0 的 Android SDK 依赖，重建共享资源，并上传未签名 Debug APK artifact。它会在上传前核验 APK 含有官方 `AndroidVpnService` 与两个 Web 资源包。它不使用任何签名密钥、不创建 Release，也尚未在远端成功运行；推送或手动触发后应先查看首次运行日志。

## 推荐接手顺序

1. 先读取 `错误记录-Android-构建.md`，确认是否使用本机或改在干净的构建机/CI 继续。
2. 若仍用本机：先只读确认 `Microsoft.Android.Ref.37/37.2.65` 与 `Microsoft.Android.Sdk.Darwin/37.2.65` 的完整性、workload resolver 是否仍错误要求 `macos`；不要盲目安装额外 workload。
3. 首选触发 GitHub Actions 的 `Android debug APK` 工作流。它会在干净的 Linux runner 从零安装 `.NET 11 SDK + android workload 11.0.101.1 + JDK 17 + Android SDK`，再 build；不要复用本机不完整 workload 目录。
4. 工具链可用后，先执行：

```bash
JAVA_HOME=/Users/mac/.local/share/isla-jdk17/Contents/Home \
ANDROID_SDK_ROOT=/Users/mac/Library/Android/sdk \
/Users/mac/.local/share/isla-dotnet/dotnet build \
  '客户端/安卓壳/Isla.Android.csproj' \
  -c Debug -f net11.0-android37.0
```

5. 出 APK 后，用 `aapt`/`apkanalyzer` 核验 applicationId、versionCode、minSdk、VPN service、`ui.zip` 与 `web-root-android.zip`；之后才连接 Android 7+ 真机测试。

## 未做事项

- 本机没有成功生成 Debug APK；GitHub Actions 的首次远端运行尚待验证。
- 没有生成 Release keystore、没有 Release APK/AAB；CI 只构建并上传未签名 Debug APK。
- 没有真机安装、VPN 权限、接入码、连接、节点切换、断开或升级测试。
- 没有创建或修改任何 access key、token、服务器、Windows 工程源码或前端业务源码。
