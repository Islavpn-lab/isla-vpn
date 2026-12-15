# Isla Android WebView shell

This is Isla's Android head, distinct from `客户端/win壳`. It uses VpnHood's official Android VPN service and `VpnHood.AppHosting.WebView.Android`; it does not implement a VPN engine or a local API of its own.

On Android, the official `VpnHood.Core.Client.VpnServices.Host.Android` package supplies the system `VpnService` inside the APK. This is the Android equivalent of the Windows shell's separate VPN Host process; do not add a second custom service or a Windows-style executable.

- Application id: `com.isla.vpn.android.web`
- Minimum Android: 7.0 / API 24
- Persisted storage folder: `IslaClient` — do not rename after the first public APK.
- `ApplicationVersion` is Android's monotonically increasing `versionCode`; raise it on every release alongside the display version. The next production Android release is `0.1.12` / `112`, aligned with the Windows tag.
- Before any build, regenerate the page archives with `../win壳/publish/Build-IslaAssets.ps1`. The APK embeds `assets/ui.zip` and the Android-only white mobile page bundle as `assets/web-root-android.zip`.
- `build.ps1` runs that shared resource build and creates a Debug APK. It refuses an unsigned Release build until external signing inputs are deliberately configured.
- GitHub Actions runs the same Debug build in a clean Ubuntu environment and uploads the resulting APK(s) as an `Isla-android-debug-*` workflow artifact. Tag `v<Version>` runs `Android signed release`, which produces an arm64 APK and AAB, verifies the APK, and attaches both plus a SHA-256 file to the GitHub Release. Its signing key is held only in GitHub Actions secrets.

The app retains VpnHood's LGPL-2.1 licensing obligations through its official packages. Do not commit access keys, keystores, passwords, or signing configuration.
