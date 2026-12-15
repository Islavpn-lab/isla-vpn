using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using VpnHood.AppHosting.Desktop.Abstractions;
using VpnHood.AppHosting.WebView;
using VpnHood.AppLogic.Api;
using VpnHood.AppLogic.Api.App;

namespace Isla.Desktop;

/// <summary>
/// Isla's owned WinForms shell.  VpnHood supplies the service, API, state and VPN
/// host; this type only presents the official web endpoint in WebView2.
/// </summary>
internal sealed class IslaDesktopUi : IDesktopUi
{
    private readonly Lock _launchLock = new();
    private readonly List<string> _pendingAccessKeys = [];
    private bool _quickLaunchPending;
    private IslaLaunches? _launches;
    private Form? _form;

    public void Run(DesktopUiParams uiParams, CancellationToken cancellationToken)
    {
        if (cancellationToken.IsCancellationRequested || uiParams.StartHidden)
            return;

        ApplicationConfiguration.Initialize();
        var launches = StartLaunches(uiParams, cancellationToken);
        var form = CreateForm();
        _form = form;

        using var cancellation = cancellationToken.Register(() => PostToForm(form, form.Close));
        using var view = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(16, 16, 16) };
        using var webView = new IslaWebView(view, Path.Combine(uiParams.UiDataPath, "WebView2"), form);
        using var webHost = new WebViewHost(webView, new IslaDesktopWebViewPageHost(uiParams.ApiUrlProvider));
        form.Controls.Add(view);

        form.Shown += (_, _) => {
            _ = launches; // launch imports proceed independently; the official API reports any failure.
            webHost.Start();
        };
        form.Activated += (_, _) => webHost.OnResume();

        try {
            Application.Run(form);
        }
        finally {
            _form = null;
            lock (_launchLock)
                _launches = null;
        }
    }

    public void RunMessage(DesktopUiMessageParams messageParams, CancellationToken cancellationToken)
    {
        if (!cancellationToken.IsCancellationRequested)
            MessageBox.Show(messageParams.Text, messageParams.AppName, MessageBoxButtons.OK, MessageBoxIcon.Information);
    }

    public Task BringToFront(CancellationToken cancellationToken)
    {
        if (_form is { } form)
            PostToForm(form, () => {
                if (form.WindowState == FormWindowState.Minimized)
                    form.WindowState = FormWindowState.Normal;
                form.Show();
                form.Activate();
                form.BringToFront();
            });
        return Task.CompletedTask;
    }

    public Task ImportAccessKey(string accessKey, CancellationToken cancellationToken)
    {
        lock (_launchLock) {
            if (_launches is { } launches)
                return launches.ImportAccessKey(accessKey, cancellationToken);

            _pendingAccessKeys.Add(accessKey);
            return Task.CompletedTask;
        }
    }

    public Task QuickLaunch(CancellationToken cancellationToken)
    {
        lock (_launchLock) {
            if (_launches is { } launches)
                return launches.QuickLaunch(cancellationToken);

            _quickLaunchPending = true;
            return Task.CompletedTask;
        }
    }

    private Task StartLaunches(DesktopUiParams uiParams, CancellationToken cancellationToken)
    {
        lock (_launchLock) {
            var launches = new IslaLaunches(uiParams.Api);
            var imports = new List<Task>();
            if (uiParams.AccessKey is not null)
                imports.Add(launches.ImportAccessKey(uiParams.AccessKey, cancellationToken));
            foreach (var accessKey in _pendingAccessKeys)
                imports.Add(launches.ImportAccessKey(accessKey, cancellationToken));
            if (uiParams.IsQuickLaunch || _quickLaunchPending)
                _ = launches.QuickLaunch(cancellationToken);

            _pendingAccessKeys.Clear();
            _quickLaunchPending = false;
            _launches = launches;
            return Task.WhenAll(imports);
        }
    }

    private static Form CreateForm() => new()
    {
        Text = "Isla vpn",
        // A desktop window is intentionally fixed: it opens at 40% of the active display's
        // usable area, fitted to the UI's 1180:780 design ratio. The title-bar maximize and
        // minimize controls remain available.
        ClientSize = GetInitialClientSize(),
        FormBorderStyle = FormBorderStyle.FixedSingle,
        MaximizeBox = true,
        MinimizeBox = true,
        SizeGripStyle = SizeGripStyle.Hide,
        StartPosition = FormStartPosition.CenterScreen,
        BackColor = Color.FromArgb(10, 11, 16),
        KeyPreview = true
    };

    private static Size GetInitialClientSize()
    {
        const double aspectRatio = 1180d / 780d;
        var workingArea = Screen.FromPoint(Cursor.Position).WorkingArea;
        var widthLimit = Math.Max(1, (int)Math.Round(workingArea.Width * 0.40));
        var heightLimit = Math.Max(1, (int)Math.Round(workingArea.Height * 0.40));
        var width = Math.Min(widthLimit, (int)Math.Round(heightLimit * aspectRatio));
        var height = (int)Math.Round(width / aspectRatio);
        return new Size(width, height);
    }

    private static void PostToForm(Form form, Action action)
    {
        try {
            if (!form.IsDisposed && form.IsHandleCreated)
                form.BeginInvoke(action);
        }
        catch (InvalidOperationException) {
            // The UI is closing; there is nothing left to bring to the foreground.
        }
    }
}

internal sealed class IslaDesktopWebViewPageHost(IDesktopApiUrlProvider apiUrlProvider) : IWebViewPageHost
{
    public Task<Uri> EnsureStarted(CancellationToken cancellationToken) => Task.FromResult(apiUrlProvider.Current);

    public event EventHandler? Restarted {
        add => apiUrlProvider.Changed += value;
        remove => apiUrlProvider.Changed -= value;
    }
}

/// <summary>Thin WinForms adapter for VpnHood's platform-neutral WebViewHost.</summary>
internal sealed class IslaWebView(WebView2 control, string userDataPath, Form form) : IWebView, IDisposable
{
    private Uri? _pendingUrl;
    private CoreWebView2? _core;
    private bool _disposed;

    public event EventHandler? PageLoaded;
    public event EventHandler? LoadFailed;
    public event EventHandler? ContentProcessGone;

    public void Initialize() => _ = InitializeAsync();

    public void Load(Uri url)
    {
        _pendingUrl = url;
        _core?.Navigate(url.ToString());
    }

    public void SetLoading(bool isLoading) => form.UseWaitCursor = isLoading;

    public void ShowError(string message)
    {
        MessageBox.Show(form, "无法启动 Isla vpn：\n" + message,
            "Isla vpn", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }

    public void Post(Action action)
    {
        try {
            if (!form.IsDisposed && form.IsHandleCreated)
                form.BeginInvoke(action);
        }
        catch (InvalidOperationException) { }
    }

    private async Task InitializeAsync()
    {
        try {
            var environment = await CoreWebView2Environment.CreateAsync(null, userDataPath);
            await control.EnsureCoreWebView2Async(environment);
            if (_disposed || control.CoreWebView2 is not { } core)
                return;

            _core = core;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.NewWindowRequested += OnNewWindowRequested;
            core.NavigationCompleted += OnNavigationCompleted;
            core.ProcessFailed += OnProcessFailed;
            if (_pendingUrl is not null)
                core.Navigate(_pendingUrl.ToString());
        }
        catch (Exception ex) {
            ShowError("WebView2 运行时缺失或初始化失败。\n\n" + ex.Message);
        }
    }

    private static void OnNewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var uri) &&
            (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeMailto))
            Process.Start(new ProcessStartInfo(uri.ToString()) { UseShellExecute = true });
    }

    private void OnNavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (e.IsSuccess)
            PageLoaded?.Invoke(this, EventArgs.Empty);
        else if (e.WebErrorStatus is CoreWebView2WebErrorStatus.ServerUnreachable or CoreWebView2WebErrorStatus.Timeout
                 or CoreWebView2WebErrorStatus.CannotConnect or CoreWebView2WebErrorStatus.ConnectionReset)
            LoadFailed?.Invoke(this, EventArgs.Empty);
    }

    private void OnProcessFailed(object? sender, CoreWebView2ProcessFailedEventArgs e)
    {
        if (e.ProcessFailedKind is CoreWebView2ProcessFailedKind.RenderProcessExited
            or CoreWebView2ProcessFailedKind.RenderProcessUnresponsive)
            ContentProcessGone?.Invoke(this, EventArgs.Empty);
    }

    public void Dispose()
    {
        _disposed = true;
        if (_core is { } core) {
            core.NewWindowRequested -= OnNewWindowRequested;
            core.NavigationCompleted -= OnNavigationCompleted;
            core.ProcessFailed -= OnProcessFailed;
        }
    }
}

/// <summary>Serializes launch imports so official profile selection and quick launch remain deterministic.</summary>
internal sealed class IslaLaunches(VpnHoodApi api)
{
    private readonly Lock _lock = new();
    private Task _turn = Task.CompletedTask;

    public Task ImportAccessKey(string accessKey, CancellationToken cancellationToken) => Enqueue(async () => {
        var profile = await api.VpnProfiles.AddByAccessKey(accessKey.Trim(), cancellationToken);
        var info = await api.App.GetInfo(cancellationToken);
        var settings = info.UserSettings;
        settings.VpnProfileId = profile.VpnProfileId;
        await api.App.SetUserSettings(settings, cancellationToken);
    }, cancellationToken);

    public Task QuickLaunch(CancellationToken cancellationToken) => Enqueue(async () => {
        var state = await api.App.GetState(cancellationToken);
        if (state.CanConnect)
            await api.App.Connect(null, null, ConnectPlanId.Normal, cancellationToken);
    }, cancellationToken);

    private Task Enqueue(Func<Task> action, CancellationToken cancellationToken)
    {
        lock (_lock) {
            var previous = _turn;
            var next = RunAfter(previous, action, cancellationToken);
            _turn = EndOfTurn(previous, next);
            return next;
        }
    }

    private static async Task RunAfter(Task previous, Func<Task> action, CancellationToken cancellationToken)
    {
        await previous.ConfigureAwait(ConfigureAwaitOptions.SuppressThrowing | ConfigureAwaitOptions.ForceYielding);
        cancellationToken.ThrowIfCancellationRequested();
        try { await action().ConfigureAwait(false); }
        catch (Exception) when (!cancellationToken.IsCancellationRequested) { }
    }

    private static async Task EndOfTurn(Task previous, Task next)
    {
        await previous.ConfigureAwait(ConfigureAwaitOptions.SuppressThrowing);
        await next.ConfigureAwait(ConfigureAwaitOptions.SuppressThrowing);
    }
}
