# Isla Windows host

Windows 版采用 VpnHood `9.1.893` 的官方 desktop host、Windows service、本地 API 和 `WindowsVpnHost`。`Desktop/IslaDesktopUi.cs` 仅实现 WinForms + WebView2 的 `IDesktopUi` 外壳；它加载官方本地 Web Host 地址，不实现 VPN、状态 API 或更新逻辑。

Windows 的窗口启动器是 `Isla.exe`，命令行启动器是 `isla-cli.exe`；两者必须保持不同名，不能只靠大小写区分。

- `VpnHost/Program.cs` 只调用 `WindowsVpnHost.Run(args)`。
- `assets/ui.zip` 提供图标、字体、主题与隐私提示；`assets/web-root-windows.zip` 只提供深色桌面网页与法律 PDF。Android 使用单独的白底手机包，不会被带进 Windows 安装器。
- 资源更新：运行 `publish/Build-IslaAssets.ps1`。该脚本不读取 key、token 或私钥。
- Windows 发布和 NSIS/更新流程：见 [publish/README.md](publish/README.md)。

前端 `../前端/api.js` 由前端维护者改接官方 API；不要恢复旧的 `127.0.0.1:28900` Python 守护进程，也不要将 access key 编入页面或安装包。

官方 VpnHood 组件和随附安装/更新脚本见 `publish/vendor/vpnhood-v9.1.893/`，并保留 LGPL-2.1 许可证与来源说明。
