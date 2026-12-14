# Android 壳错误记录（2026-12-15）

本文件只记录本次 Android 壳构建的事实、失败原因和不应重复的操作。未包含任何凭据。

## 1. 初始环境缺失

**现象**：Mac 起初没有 `dotnet`、JDK、Android SDK 或 Android workload。

**采取的操作**：安装 .NET 11.0.100、JDK 17、Android command-line tools、API 37.0、Build Tools 37.0.0、platform-tools，并运行 `dotnet workload install android`。

**问题**：首次安装命令使用了 SDK 初始提供的 Android `37.0.0-preview.6.59` workload，后续编译发现它的 Java.Interop 版本为 10，而 VpnHood 9.1.893 Android NuGet 二进制引用 Java.Interop 11。

**错误**：

```text
CS1705: VpnHood.*.Android uses Java.Interop, Version=11.0.0.0,
which is higher than the referenced Java.Interop, Version=10.0.0.0.
```

**我的错误**：没有在安装前先核对 VpnHood 9.1.893 对应的官方 Android workload 版本，导致装入 preview workload 后才发现不兼容。

## 2. SDK 平台包名误判

**现象**：`sdkmanager 'platforms;android-37'` 失败。

**原因**：当前 Android SDK 的实际包名是 `platforms;android-37.0`。

**修正状态**：已成功安装 `platforms;android-37.0`、`build-tools;37.0.0`、`platform-tools`。

**我的错误**：没有先运行 `sdkmanager --list` 确认实际包名，产生了一次无效命令。

## 3. 官方 servicing workload 的磁盘空间问题

**依据**：.NET Android 官方 37.2.65 发布说明给出的对应操作是：

```bash
dotnet workload install android --version 11.0.101.1
```

**目的**：升级到 Android 37.2.65，以获得与 VpnHood 二进制相符的 Java.Interop 11。

**首次结果**：失败并回滚。

```text
No space left on device
```

**原因**：本机数据卷初始只余约 4.1 GB；全量 workload 安装会同时下载多架构和 NativeAOT runtime，临时解压时超出空间。

**后续处理**：仅清理了本次过程创建的、可重新下载的 `/private/tmp/isla-*` 临时文件及 Android `obj`，释放约 1.8 GB。未清理项目源代码、服务器文件、密钥或既有用户文件。

## 4. servicing workload 状态不一致

**当前 `dotnet workload list`**：显示 `android 37.2.65/11.0.100`。

**但最后 build 报**：

```text
NETSDK1147: To build this project, the following workloads must be installed: macos
```

Android app 不应该需要 macOS workload。原因推断是：尝试升级 workload 时，workload manifest 已切换到 11.0.101.1，但全量 pack 的安装被中断/部分回滚，导致 resolver 的可用 workload 状态与实际 pack 目录不一致。

**重要**：不要把这个错误误解为 Android 壳需要开发 macOS 应用，也不要为了绕过它盲目安装完整 `macos` workload；那会继续占用数 GB，且与生成 APK 无关。

## 5. 手动补 pack 的不完整结果

为了避开全量 workload 下载，我尝试只下载官方 `37.2.65` 的最小 pack：

- `Microsoft.Android.Ref.37`
- `Microsoft.Android.Sdk.Darwin`
- `Microsoft.Android.Runtime.37.android`

其中 `Microsoft.Android.Sdk.Darwin/37.2.65` 已能找到 `Xamarin.Android.Tooling.targets`。但在交接时，尚未完成一次成功 build，因此不能宣称整套 pack/resolver 状态正确。

**接手要求**：先验证 pack 内容和 resolver，再 build；如果 resolver 仍请求无关 workload，优先在干净、有足够磁盘空间的构建机上按照官方安装顺序重建，而不是继续在这台空间紧张的 Mac 手工拼 pack。

## 6. 工程级错误与已修正项

- 初始 C# 使用 `SoftInput.AdjustResize`，当前绑定环境没有这个枚举名称。该项未完成修正；可删掉 `WindowSoftInputMode` 或确认正确 Android 绑定枚举后再加。
- 官方 VpnHood build targets 要求 `Company` 在 NuGet build-transitive props 导入前就存在。已用 `客户端/安卓壳/Directory.Build.props` 提供。
- 官方 Android 启动画面读取 `VhAppSettingsFile` 中的 `UiTheme`。已添加只含 `{ "UiTheme": "isla" }` 的非敏感 `appsettings.json`。

## 7. 对本次处理的总结

我犯的核心错误是：没有先锁定官方 Android workload 版本与 VpnHood 9.1.893 的二进制依赖，再开始下载和构建；随后在本机空间不足时仍尝试通过全量 workload 安装修复，造成了明显的时间浪费。后续应在干净且空间充足的构建环境一次性安装官方匹配工具链，或先完整验证当前本机 resolver，再继续。
