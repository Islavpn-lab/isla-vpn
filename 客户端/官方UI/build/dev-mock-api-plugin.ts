import type { Plugin } from 'vite';

/**
 * Dev-only mock middleware for local visual preview on macOS where no Windows VpnHood WebHost runs.
 * Activated ONLY when `VITE_MOCK_API=1` during `vite dev`. Production `vite build` never includes it,
 * keeping the official ClientApiFactory -> /api/* wiring 100% untouched.
 */
export function devMockApi(): Plugin {
  return {
    name: 'isla-dev-mock-api',
    apply: 'serve',
    configureServer(server) {
      if (process.env.VITE_MOCK_API !== '1') return;

      const profileId = '00000000-0000-0000-0000-000000000001';
      let configTime = new Date().toISOString();
      let connectionState: 'None' | 'Connecting' | 'Connected' | 'Disconnecting' = 'None';
      let connectStartTime: number | null = null;
      let selectedLocation = 'SG/Singapore';

      const locationInfos = [
        {
          serverLocation: '*/*',
          countryName: 'Auto',
          countryCode: '*',
          regionName: '*',
          isAuto: true,
          hasRegion: false,
          hasMultipleRegions: false,
          options: { hasFree: true, hasPremium: false, hasUnblockable: false, normal: 1 },
        },
        {
          serverLocation: 'SG/Singapore',
          countryName: 'Singapore',
          countryCode: 'SG',
          regionName: 'Singapore',
          isAuto: false,
          hasRegion: true,
          hasMultipleRegions: false,
          options: { hasFree: true, hasPremium: false, hasUnblockable: false, normal: 1 },
        },
        {
          serverLocation: 'US/California',
          countryName: 'United States',
          countryCode: 'US',
          regionName: 'California',
          isAuto: false,
          hasRegion: true,
          hasMultipleRegions: false,
          options: { hasFree: true, hasPremium: false, hasUnblockable: false, normal: 1 },
        },
        {
          serverLocation: 'GB/London',
          countryName: 'United Kingdom',
          countryCode: 'GB',
          regionName: 'London',
          isAuto: false,
          hasRegion: true,
          hasMultipleRegions: false,
          options: { hasFree: true, hasPremium: false, hasUnblockable: false, normal: 1 },
        },
      ];

      let userSettings: Record<string, unknown> = {
        isLicenseAccepted: true,
        cultureCode: 'zh',
        vpnProfileId: profileId,
        maxPacketChannelCount: 4,
        channelProtocol: 'Udp',
        useTcpForwarding: false,
        dropUdp: false,
        dropQuic: false,
        allowAnonymousTracker: false,
        allowRemoteAccess: false,
        includeLocalNetwork: false,
        useVpnAdapterIpFilter: false,
        useAppIpFilter: false,
        splitByCountryMode: 'IncludeAll',
        splitByCountries: [],
        splitByAppMode: 'All',
        splitByApps: [],
        dnsMode: 'AdapterDns',
        dnsServers: [],
        customData: null,
        debugData1: null,
        debugData2: null,
        logAnonymous: true,
        proxySettings: { mode: 'NoProxy', autoUpdateOptions: { url: null, interval: '24:00:00' } },
      };

      const descriptor = {
        version: '0.2.0',
        appId: 'com.isla.vpn.windows',
        appName: 'Isla vpn',
        packageTitle: 'Isla',
        companyName: 'Isla',
        uiTheme: 'isla',
        logoAssetPath: '',
        privacyConsentAssetName: 'privacy-consent-isla',
        showPoweredBy: false,
        isDebugMode: false,
        isAddAccessKeySupported: true,
        isAccountSupported: false,
        isBillingSupported: false,
        isExcludeAppsSupported: false,
        isIncludeAppsSupported: false,
        isExcludeIpRangesSupported: true,
        isIncludeIpRangesSupported: true,
        isQuickLaunchSupported: false,
        alwaysOnSupport: 'None',
        isKillSwitchSupported: false,
        killSwitchOffScriptPath: null,
        isAutomaticUpdateSupported: true,
        isSplitCountrySupported: true,
        isUserReviewSupported: false,
        isAnonymousTrackerSupported: false,
        isQuicSupported: false,
        isLicenseAgreementRequired: false,
        isTv: false,
        osType: 'Windows',
        clientId: 'isla-local-preview',
        authProviderIds: [],
        premium: null,
        links: {
          privacyPolicy: null,
          termsOfService: null,
          support: null,
          homePage: null,
          download: null,
        },
      };

      const intentFeatures = {
        isRequestNotificationSupported: false,
        isRequestQuickLaunchSupported: false,
        isOpenAlwaysOnPageSupported: false,
        isOpenKillSwitchPageSupported: false,
        isOpenAppNotificationPageSupported: false,
        isOpenAppSettingsPageSupported: false,
      };

      const availableCultureInfos = [
        { code: 'en', nativeName: 'English' },
        { code: 'zh', nativeName: '中文 (简体)' },
      ];

      function getCurrentLocationInfo() {
        return locationInfos.find((l) => l.serverLocation === selectedLocation) ?? locationInfos[1];
      }

      function buildProfileInfos() {
        return [
          {
            vpnProfileId: profileId,
            vpnProfileName: 'Isla Network',
            tokenId: 'isla-demo-token',
            supportId: null,
            customData: null,
            isPremiumLocationSelected: false,
            isPremiumAccount: false,
            selectedLocationInfo: getCurrentLocationInfo(),
            locationInfos,
            hostNames: ['sg.isla.vpn', 'us.isla.vpn', 'uk.isla.vpn'],
            isBuiltIn: false,
            canGoPremium: false,
            canTryPremium: false,
          },
        ];
      }

      function buildState() {
        const isConnected = connectionState === 'Connected';
        const elapsedSec = isConnected && connectStartTime ? Math.max(1, Math.floor((Date.now() - connectStartTime) / 1000)) : 0;
        const sent = isConnected ? elapsedSec * 145000 : 0;
        const received = isConnected ? elapsedSec * 620000 : 0;
        const currentCulture =
          availableCultureInfos.find((c) => c.code === userSettings.cultureCode) ?? availableCultureInfos[0];

        return {
          configTime,
          connectionState,
          connectRequestTime: connectStartTime ? new Date(connectStartTime).toISOString() : null,
          stateProgress: connectionState === 'Connecting' ? 65 : null,
          isIdle: connectionState === 'None',
          canConnect: connectionState === 'None',
          canDisconnect: connectionState === 'Connected' || connectionState === 'Connecting',
          canDiagnose: connectionState === 'None',
          isDiagnosing: false,
          isWaitingForInternalAd: false,
          isQuickLaunchRecommended: false,
          userReviewRecommended: 0,
          hasDiagnoseRequested: false,
          hasDisconnectedByUser: false,
          hasProblemDetected: false,
          lastError: null,
          vpnProfile: buildProfileInfos()[0],
          serverLocationInfo: getCurrentLocationInfo(),
          currentUiCultureInfo: currentCulture,
          systemUiCultureInfo: availableCultureInfos[0],
          updaterStatus: null,
          isProxyEndPointActive: false,
          splitTunnelingState: {
            isSplittingTraffic: userSettings.splitByCountryMode !== 'IncludeAll',
            isSplitByCountryActive: userSettings.splitByCountryMode !== 'IncludeAll',
            isSplitByAppActive: false,
            isSplitByIpActive: false,
          },
          sessionInfo: isConnected
            ? {
                accessInfo: { maxTotalTraffic: 0, expirationTime: null },
                isPremiumSession: false,
                suppressedTo: 'None',
                suppressedBy: 'None',
                clientPublicIpAddress: '206.189.91.251',
                serverVersion: '9.1.893',
                serverLocationInfo: getCurrentLocationInfo(),
                channelProtocol: userSettings.channelProtocol,
                isUdpChannelSupported: true,
                isTcpForwardingSupported: true,
                createdTime: connectStartTime ? new Date(connectStartTime).toISOString() : new Date().toISOString(),
              }
            : null,
          sessionStatus: isConnected
            ? {
                connectorStat: { createdConnectionCount: 18, freeConnectionCount: 2, reusedConnectionCount: 14, requestCount: 120 },
                speed: { sent: 148000, received: 642000 },
                sessionTraffic: { sent, received },
                sessionSplitTraffic: { sent: 0, received: 0 },
                cycleTraffic: { sent, received },
                totalTraffic: { sent, received },
                tcpTunnelledCount: 12,
                tcpPassthruCount: 0,
                activePacketChannelCount: 4,
                channelProtocol: userSettings.channelProtocol,
                isUdpMode: userSettings.channelProtocol === 'Udp',
                canExtendByRewardedAd: false,
                sessionMaxTraffic: 0,
                sessionExpirationTime: null,
                activeClientCount: 1,
              }
            : null,
          clientCountryCode: 'CN',
          clientCountryName: 'China',
          purchaseState: null,
          systemBarsInfo: { topHeight: 0, bottomHeight: 0 },
        };
      }

      function buildConfig() {
        return {
          descriptor,
          state: buildState(),
        userSettings,
        vpnProfileInfos: buildProfileInfos(),
        availableCultureInfos,
        intentFeatures,
        isRemote: false,
      };
      }

      server.middlewares.use((req, res, next) => {
        const urlStr = req.url ?? '';
        if (!urlStr.startsWith('/api/')) return next();

        const parsed = new URL(urlStr, 'http://localhost');
        const pathname = parsed.pathname;
        const method = (req.method ?? 'GET').toUpperCase();

        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const json = (payload: unknown, status = 200) => {
            res.statusCode = status;
            res.setHeader('Content-Type', 'application/json');
            res.end(payload === undefined ? '' : JSON.stringify(payload));
          };

          if (pathname === '/api/app/configure' && (method === 'PATCH' || method === 'POST')) {
            return json(buildConfig());
          }
          if (pathname === '/api/app/info' && method === 'GET') {
            return json(buildConfig());
          }
          if (pathname === '/api/app/state' && method === 'GET') {
            return json(buildState());
          }
          if (pathname === '/api/app/user-settings' && method === 'PUT') {
            try {
              userSettings = { ...userSettings, ...JSON.parse(rawBody || '{}') };
              configTime = new Date().toISOString();
            } catch {
              // ignore invalid JSON in dev mock
            }
            return json(undefined, 204);
          }
          if (pathname === '/api/app/connect' && method === 'POST') {
            const loc = parsed.searchParams.get('serverLocation');
            if (loc) selectedLocation = loc;
            connectionState = 'Connecting';
            setTimeout(() => {
              if (connectionState === 'Connecting') {
                connectionState = 'Connected';
                connectStartTime = Date.now();
              }
            }, 650);
            return json(undefined, 204);
          }
          if (pathname === '/api/app/disconnect' && method === 'POST') {
            connectionState = 'None';
            connectStartTime = null;
            return json(undefined, 204);
          }
          if (pathname === '/api/app/countries' && method === 'GET') {
            return json([
              { countryCode: 'CN', englishName: 'China', translatedName: 'China' },
              { countryCode: 'SG', englishName: 'Singapore', translatedName: 'Singapore' },
              { countryCode: 'US', englishName: 'United States', translatedName: 'United States' },
              { countryCode: 'GB', englishName: 'United Kingdom', translatedName: 'United Kingdom' },
            ]);
          }
          if (pathname === '/api/vpn-profiles/access-keys' && method === 'PUT') {
            const key = parsed.searchParams.get('accessKey') ?? '';
            if (!key.startsWith('vh:')) {
              return json({ typeName: 'FormatException', message: 'Invalid access key format' }, 400);
            }
            configTime = new Date().toISOString();
            return json(buildProfileInfos()[0]);
          }
          if (pathname.startsWith('/api/vpn-profiles/') && method === 'PATCH') {
            try {
              const body = JSON.parse(rawBody || '{}');
              if (body?.selectedLocation?.value) {
                selectedLocation = body.selectedLocation.value;
                configTime = new Date().toISOString();
              }
            } catch {
              // ignore
            }
            return json(buildProfileInfos()[0]);
          }
          if (pathname === '/api/app/clear-last-error' && method === 'POST') {
            return json(undefined, 204);
          }

          return json({}, 200);
        });
      });
    },
  };
}
