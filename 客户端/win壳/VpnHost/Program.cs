using VpnHood.Core.Client.VpnServices.Host.WindowsTun;

namespace Isla.VpnHost;

internal static class Program
{
    private static Task<int> Main(string[] args) => WindowsVpnHost.Run(args);
}
