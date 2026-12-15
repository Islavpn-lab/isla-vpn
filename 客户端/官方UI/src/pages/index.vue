<script setup lang="ts">
import { computed, ref } from 'vue';
import { AppConnectionState } from '@/services/VpnHood.Client.Api';
import { VpnHoodApp } from '@/services/VpnHoodApp';
import i18n from '@/locales/i18n';
import router from '@/services/router';
import { ConnectManager } from '@/helpers/ConnectManager';
import { Util } from '@/helpers/Util';
import { ComponentRouteController } from '@/services/ComponentRouteController';
import { ComponentName } from '@/helpers/UiConstants';
import UpdateSnackbar from '@/components/Home/UpdateSnackbar.vue';
import UserReviewDialog from '@/components/Home/UserReviewDialog.vue';
import BadgeDialog from '@/components/Home/BadgeDialog.vue';
import DeveloperDialog from '@/components/Home/DeveloperDialog.vue';
import CountryFlagWrapper from '@/components/CountryFlagWrapper.vue';
import IslaWordmark from '@/components/IslaWordmark.vue';

const vhApp = VpnHoodApp.instance;
const locale = i18n.global.t;

const badgeDialogModel = ref(new ComponentRouteController(ComponentName.BadgeDialog));
const navigationDrawerModel = ref(new ComponentRouteController(ComponentName.NavigationDrawer));
const isShowUserReview = computed((): boolean => vhApp.data.state.userReviewRecommended !== 0);

const isBusy = computed((): boolean => {
  const s = vhApp.data.connectionState;
  return (
    s === AppConnectionState.Connecting ||
    s === AppConnectionState.Initializing ||
    s === AppConnectionState.Waiting ||
    s === AppConnectionState.WaitingForVpnPermission ||
    s === AppConnectionState.FindingReachableServer ||
    s === AppConnectionState.FindingBestServer ||
    s === AppConnectionState.ValidatingProxies ||
    s === AppConnectionState.Disconnecting ||
    s === AppConnectionState.Diagnosing
  );
});

const isConnectDisabled = computed((): boolean => {
  return vhApp.data.connectionState !== AppConnectionState.None && !vhApp.data.state.canDisconnect;
});

let lastConnectPressedTime = Date.now() - 1000;
async function onConnectButtonClick(): Promise<void> {
  if (lastConnectPressedTime >= Date.now() - 1000) return;
  lastConnectPressedTime = Date.now();

  // Official disconnect wiring
  if (vhApp.data.state.canDisconnect && !vhApp.data.uiState.uiDisconnectInProgress) {
    await vhApp.disconnect();
    return;
  }

  // Official connect wiring
  if (vhApp.data.state.canConnect && !vhApp.data.uiState.uiConnectInProgress) {
    await ConnectManager.connectWithCurrentProfile({ isDiagnose: false });
  }
}

const activeLocationTitle = computed((): string => {
  if (!vhApp.isSingleProfileMode()) {
    return vhApp.data.state.vpnProfile?.vpnProfileName ?? locale('NO_SERVER_SELECTED');
  }
  const info = vhApp.data.state.serverLocationInfo;
  if (!info) return locale('NO_LOCATION_SELECTED');
  if (info.isAuto) return locale('AUTO_SELECT');
  const countryName = vhApp.getCountryName(info.countryCode, info.countryName);
  return countryName.replace('United States', 'USA');
});

const activeLocationSub = computed((): string => {
  const info = vhApp.data.state.serverLocationInfo;
  if (!info || info.isAuto) return locale('AUTO');
  if (info.hasRegion && info.regionName) return info.regionName;
  return info.countryName;
});

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const kb = 1024;
  const mb = kb * 1024;
  const gb = mb * 1024;
  if (bytes >= gb) return `${(bytes / gb).toFixed(2)} GB`;
  if (bytes >= mb) return `${(bytes / mb).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / kb))} KB`;
}

const sessionTotalText = computed((): string => {
  const traffic = vhApp.data.state.sessionStatus?.sessionTraffic;
  if (!traffic) return '0 MB';
  return formatBytes((traffic.sent ?? 0) + (traffic.received ?? 0));
});

const protocolLabel = computed((): string => {
  return locale(Util.protocolTitle(vhApp.data.activeProtocol));
});

const statusSubtext = computed((): string => {
  if (vhApp.data.isConnected) {
    return `${activeLocationTitle.value} · ${protocolLabel.value}`;
  }
  if (isBusy.value) {
    return locale('PLEASE_WAIT') !== 'PLEASE_WAIT' ? locale('PLEASE_WAIT') : protocolLabel.value;
  }
  return protocolLabel.value;
});

function openServers(): void {
  if (!vhApp.data.descriptor.isAddAccessKeySupported && vhApp.data.vpnProfileInfos.length === 0) {
    vhApp.showErrorMessage(locale('NO_VPN_PROFILE_AVAILABLE'));
    return;
  }
  router.push({ name: 'SERVERS' });
}

function openStatistics(): void {
  router.push({ name: 'STATISTICS' });
}
</script>

<template>
  <v-sheet
    id="homeContainer"
    class="isla-home"
    :class="[vhApp.data.descriptor.uiTheme, vhApp.data.userSettings.cultureCode]"
  >
    <!-- Top header: desktop centered wordmark; mobile adds left drawer button -->
    <header class="isla-home__header">
      <button
        type="button"
        class="isla-home__menu-btn"
        aria-label="Menu"
        @click="navigationDrawerModel.show()"
      >
        <v-icon icon="mdi-menu" size="24" />
      </button>
      <IslaWordmark :size="36" class="isla-home__wordmark-desktop" />
      <IslaWordmark :size="32" class="isla-home__wordmark-mobile" />
      <span class="isla-home__header-spacer" aria-hidden="true" />
    </header>

    <!-- Center minimal power button (matches Figure 2 + Figure 4 type scale) -->
    <section class="isla-home__hero">
      <button
        id="connectBtn"
        type="button"
        class="isla-power-btn"
        :class="{
          'is-connected': vhApp.data.isConnected,
          'is-busy': isBusy,
        }"
        :disabled="isConnectDisabled"
        :aria-label="vhApp.data.connectionStateText"
        @click="onConnectButtonClick()"
      >
        <span class="isla-power-btn__ring" aria-hidden="true" />
        <svg class="isla-power-btn__svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M21.5 19.2C16.2 22.8 13 28.9 13 35.6C13 46.1 21.5 54.6 32 54.6C42.5 54.6 51 46.1 51 35.6C51 28.9 47.8 22.8 42.5 19.2"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
          />
          <line
            x1="32"
            y1="10.5"
            x2="32"
            y2="31.5"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
          />
        </svg>
      </button>

      <div class="isla-home__status" :class="{ 'is-connected': vhApp.data.isConnected }">
        {{ vhApp.data.connectionStateText }}
      </div>
      <div class="isla-home__substatus">
        {{ statusSubtext }}
      </div>
    </section>

    <!-- Bottom dual summary cards (matches Figure 2: Virtual location & Daily/Session data) -->
    <section class="isla-home__cards">
      <button
        id="serverButton"
        type="button"
        class="isla-card"
        @click="openServers()"
      >
        <div class="isla-card__label">
          {{ vhApp.isSingleProfileMode() ? locale('LOCATION') : locale('SERVER') }}
        </div>
        <div class="isla-card__row">
          <div class="isla-card__left">
            <div class="isla-card__flag">
              <country-flag-wrapper
                v-if="vhApp.data.state.serverLocationInfo?.isAuto === false"
                :country-code="vhApp.data.state.serverLocationInfo?.countryCode"
              />
              <v-icon v-else icon="mdi-earth" size="24" color="#8A93C9" />
            </div>
            <div class="isla-card__text">
              <div class="isla-card__value">{{ activeLocationTitle }}</div>
              <div class="isla-card__meta">{{ activeLocationSub }}</div>
            </div>
          </div>
          <v-icon :icon="Util.getLocalizedRightChevron()" size="20" class="isla-card__chevron" />
        </div>
      </button>

      <button
        type="button"
        class="isla-card"
        @click="openStatistics()"
      >
        <div class="isla-card__label">
          {{ locale('STATISTICS') }}
        </div>
        <div class="isla-card__row">
          <div class="isla-card__text">
            <div class="isla-card__value">{{ sessionTotalText }}</div>
            <div class="isla-card__meta">
              {{ protocolLabel }}
            </div>
          </div>
          <v-icon :icon="Util.getLocalizedRightChevron()" size="20" class="isla-card__chevron" />
        </div>
      </button>
    </section>

    <!-- Official global dialogs / snackbars preserved intact -->
    <UpdateSnackbar v-model="vhApp.data.uiState.showUpdateSnackbar" />
    <UserReviewDialog v-model="isShowUserReview" />
    <badge-dialog v-model="badgeDialogModel.isVisible" />
    <developer-dialog v-model="vhApp.data.uiState.isShowDeveloperDialog" />
  </v-sheet>
</template>

<style scoped>
.isla-home {
  height: 100%;
  min-height: 100%;
  background-color: var(--isla-ink) !important;
  padding: 28px 32px 28px !important;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
}

.isla-home__header {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-top: 4px;
  position: relative;
}

.isla-home__menu-btn,
.isla-home__header-spacer,
.isla-home__wordmark-mobile {
  display: none;
}

@media (max-width: 679px) {
  .isla-home {
    padding: 20px 18px 22px !important;
  }

  .isla-home__header {
    justify-content: space-between;
  }

  .isla-home__menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--isla-white);
    cursor: pointer;
  }

  .isla-home__header-spacer {
    display: inline-block;
    width: 40px;
    height: 40px;
  }

  .isla-home__wordmark-desktop {
    display: none;
  }

  .isla-home__wordmark-mobile {
    display: inline-flex;
  }

  .isla-home__cards {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.isla-home__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin: auto 0;
}

.isla-power-btn {
  position: relative;
  width: 164px;
  height: 164px;
  border-radius: 50%;
  border: 3.5px solid var(--isla-accent);
  background: radial-gradient(circle at 50% 45%, #18181f 0%, #101010 72%);
  color: var(--isla-white);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 0 0 1px rgba(138, 147, 201, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.15s ease, background-color 0.25s ease;
}

.isla-power-btn:hover:not(:disabled) {
  border-color: var(--isla-accent-bright);
  box-shadow: 0 0 32px rgba(125, 150, 248, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.isla-power-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.isla-power-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.isla-power-btn.is-connected {
  border-color: var(--isla-accent-bright);
  box-shadow: 0 0 42px rgba(125, 150, 248, 0.34), inset 0 0 24px rgba(125, 150, 248, 0.1);
}

.isla-power-btn__ring {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2px solid transparent;
  pointer-events: none;
}

.isla-power-btn.is-busy .isla-power-btn__ring {
  border-top-color: var(--isla-accent-bright);
  border-right-color: var(--isla-accent);
  animation: isla-spin 1s linear infinite;
}

.isla-power-btn__svg {
  width: 58px;
  height: 58px;
  color: var(--isla-white);
  display: block;
}

.isla-home__status {
  margin-top: 6px;
  font-size: var(--isla-type-24);
  font-weight: 600;
  line-height: 1.25;
  color: var(--isla-white);
  letter-spacing: -0.01em;
}

.isla-home__status.is-connected {
  color: var(--isla-accent-bright);
}

.isla-home__substatus {
  font-size: var(--isla-type-12);
  font-weight: 400;
  color: var(--isla-text-2);
}

.isla-home__cards {
  width: 100%;
  max-width: 720px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.isla-card {
  width: 100%;
  background-color: var(--isla-surface);
  border: 1px solid var(--isla-divider);
  border-radius: 10px;
  padding: 18px 20px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.isla-card:hover {
  background-color: var(--isla-raised);
  border-color: var(--isla-accent);
}

.isla-card__label {
  font-size: var(--isla-type-14);
  font-weight: 400;
  color: var(--isla-text-2);
  line-height: 1.3;
}

.isla-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.isla-card__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.isla-card__flag {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--isla-raised);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 32px;
  overflow: hidden;
}

.isla-card__text {
  min-width: 0;
}

.isla-card__value {
  font-size: var(--isla-type-20);
  font-weight: 600;
  color: var(--isla-white);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.isla-card__meta {
  margin-top: 2px;
  font-size: var(--isla-type-12);
  font-weight: 400;
  color: var(--isla-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.isla-card__chevron {
  color: var(--isla-text-2);
  flex: 0 0 auto;
}

@keyframes isla-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
