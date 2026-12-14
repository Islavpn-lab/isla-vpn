using Android.App;
using Android.Content;
using Android.Content.PM;
using Android.OS;
using VpnHood.AppLogic.App.Android.Constants;
using VpnHood.AppHosting.WebView.Android;

namespace Isla.Android;

/// <summary>Isla's launcher activity. The official WebView host serves the bundled page from the local API web host.</summary>
[Activity(
    Name = "com.isla.vpn.android.web.MainActivity",
    MainLauncher = true,
    Label = "Isla",
    Theme = "@style/Theme.Isla",
    LaunchMode = LaunchMode.SingleTop,
    Exported = true,
    ScreenOrientation = ScreenOrientation.Unspecified,
    // VpnHood publishes the binding-safe Android soft-input mode constant.
    WindowSoftInputMode = AndroidMainActivityConstants.WindowSoftInputMode,
    ConfigurationChanges = ConfigChanges.Orientation | ConfigChanges.ScreenSize | ConfigChanges.SmallestScreenSize |
                           ConfigChanges.ScreenLayout | ConfigChanges.UiMode | ConfigChanges.Density)]
[IntentFilter([Intent.ActionMain], Categories = [Intent.CategoryLauncher, Intent.CategoryLeanbackLauncher])]
public sealed class MainActivity : AndroidWebViewMainActivity
{
    protected override AndroidWebViewMainActivityOptions CreateActivityOptions() => new()
    {
        // Android 7's System WebView is supported; current web UI requires Chromium 69 or newer.
        WebViewRequiredVersion = 69
    };
}
