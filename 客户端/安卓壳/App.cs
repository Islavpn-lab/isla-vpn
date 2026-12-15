using Android.App;
using Android.Runtime;
using VpnHood.AppHosting.WebView.Android;
using VpnHood.AppLogic.Api.WebHost;
using VpnHood.AppLogic.App;
using VpnHood.AppLogic.App.Android.Constants;
using VpnHood.Net.Toolkit.Assets;

namespace Isla.Android;

/// <summary>
/// Isla's Android application head. VpnHood owns the app logic, local API host and VPN service;
/// this class supplies Isla identity and the packaged web resources only.
/// </summary>
[Application(
    Label = "Isla vpn",
    Icon = "@mipmap/isla_icon",
    Theme = "@style/Theme.Isla",
    // Keep VpnHood's shipped security policy: it permits only the app's loopback HTTP host
    // and carries the compatibility trust anchors required by the official Android web host.
    NetworkSecurityConfig = AndroidAppConstants.NetworkSecurityConfig,
    AllowBackup = false,
    SupportsRtl = true)]
public sealed class App(IntPtr javaReference, JniHandleOwnership transfer)
    : AndroidWebViewApplication(javaReference, transfer)
{
#if DEBUG
    // Match VpnHood's official Android head: Debug keeps the local API available for development.
    private const bool IsDebugMode = true;
#else
    private const bool IsDebugMode = false;
#endif

    protected override AppInitParams CreateInitParams() => new()
    {
        AppId = PackageName ?? throw new InvalidOperationException("Android package id is unavailable."),
        AppName = "Isla vpn",
        AppVersion = typeof(App).Assembly.GetName().Version
                     ?? throw new InvalidOperationException("Android application version is unavailable."),
        // Earlier unreleased test APKs wrote malformed extracted assets under "Isla". No customer
        // data exists yet, so start the first real release in a clean folder rather than inheriting
        // the broken Web Host cache left by an in-place upgrade.
        StorageFolderName = "IslaClient",
        AppOptionsFactory = CreateAppOptions
    };

    private static AppOptions CreateAppOptions(AppOptionsContext context) => new(context, IsDebugMode)
    {
        AppIdBase = "com.isla.vpn",
        PackageTitle = "Isla vpn",
        CompanyName = "Isla",
        UiTheme = "isla",
        IsAddAccessKeySupported = true,
        LogoAssetPath = "assets/icon.png",
        PrivacyConsentAssetName = "privacy-consent-isla",
        IpLocationZipAsset = new Asset(context.PackagedAssetProvider, "iplocations/IpLocations.zip"),
        UiZipAssets = [new Asset(context.PackagedAssetProvider, "assets/ui.zip")],
        WebRootZipAsset = new Asset(context.PackagedAssetProvider, "assets/web-root-android.zip"),
        WebHostFactory = new VpnHoodAppWebHostFactory()
    };
}
