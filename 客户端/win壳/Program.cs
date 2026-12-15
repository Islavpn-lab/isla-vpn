using Isla.Desktop;
using VpnHood.AppHosting.Desktop;
using VpnHood.AppHosting.Desktop.WindowsTun;
using VpnHood.AppLogic.Api.WebHost;
using VpnHood.AppLogic.App;
using VpnHood.AppLogic.App.Services.Updaters;
using VpnHood.AppLogic.App.WindowsTun;
using VpnHood.Net.Toolkit.Assets;

namespace Isla;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args) => WindowsDesktopHost.Run(args, new DesktopInitParams
    {
        AppId = "com.isla.vpn.windows.web",
        AppName = "Isla vpn",
        AppVersion = typeof(Program).Assembly.GetName().Version
                     ?? throw new InvalidOperationException("缺少程序集版本。"),
        AppOptionsFactory = CreateAppOptions,
        IsAddAccessKeySupported = true,
        Ui = new IslaDesktopUi()
    });

    private static AppOptions CreateAppOptions(AppOptionsContext context)
    {
        var options = new AppOptions(context, isDebugMode: false)
        {
            AppIdBase = "com.isla.vpn",
            PackageTitle = "Isla",
            CompanyName = "Isla",
            UiTheme = "isla",
            IsAddAccessKeySupported = true,
            LogoAssetPath = "assets/icon.png",
            PrivacyConsentAssetName = "privacy-consent-isla",
            IpLocationZipAsset = new Asset(context.PackagedAssetProvider, "iplocations/IpLocations.zip"),
            UiZipAssets = [new Asset(context.PackagedAssetProvider, "assets/ui.zip")],
            WebRootZipAsset = new Asset(context.PackagedAssetProvider, "assets/web-root-windows.zip"),
            WebHostFactory = new VpnHoodAppWebHostFactory()
        };

        if (WindowsAppUpdaterProvider.TryCreate(context) is { } updaterProvider)
        {
            options.UpdaterOptions = new AppUpdaterOptions
            {
                UpdateInfoUrl = updaterProvider.UpdateInfoUrl,
                UpdaterProvider = updaterProvider
            };
        }

        return options;
    }
}
