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
    Label = "Isla vpn",
    // Android 12+ shows this short vector splash first; OnCreate immediately switches to Theme.Isla.
    Theme = "@style/Theme.Isla.Starting",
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
    protected override void OnCreate(Bundle? savedInstanceState)
    {
        // Do this before VpnHood creates the WebView. The platform starting theme is only for the
        // cold-start handoff; the WebView itself always uses Isla's normal light mobile chrome.
        SetTheme(Resource.Style.Theme_Isla);
        base.OnCreate(savedInstanceState);
    }

    protected override AndroidWebViewMainActivityOptions CreateActivityOptions() => new()
    {
        // Android 7's System WebView is supported; current web UI requires Chromium 69 or newer.
        WebViewRequiredVersion = 69
    };
}
