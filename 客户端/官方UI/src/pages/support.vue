<script setup lang="ts">
import { computed, ref } from 'vue';
import AppBar from '@/components/AppBar.vue';
import { VpnHoodApp } from '@/services/VpnHoodApp';
import i18n from '@/locales/i18n';
import { Util } from '@/helpers/Util';
import LegalPdfDialog from '@/components/LegalPdfDialog.vue';

const vhApp = VpnHoodApp.instance;
const locale = i18n.global.t;

const supportEmail = 'support@islavpn.com';
const isCheckingUpdate = ref(false);
const copiedEmail = ref(false);

const isChinese = computed(() => {
  const code = (i18n.global.locale.value || vhApp.data.state.currentUiCultureInfo?.code || '').toLowerCase();
  return code.startsWith('zh');
});

const privacyPdfName = computed(() =>
  isChinese.value ? 'Isla-vpn-Privacy-Policy-ZH.pdf' : 'Isla-vpn-Privacy-Policy-EN.pdf'
);
const termsPdfName = computed(() =>
  isChinese.value ? 'Isla-vpn-Terms-of-Service-ZH.pdf' : 'Isla-vpn-Terms-of-Service-EN.pdf'
);

const pdfDialogOpen = ref(false);
const pdfDialogTitle = ref('');
const pdfDialogUrl = ref('');
const pdfDialogDownloadName = ref('');

function openLegalPdf(kind: 'privacy' | 'terms'): void {
  const isPrivacy = kind === 'privacy';
  const fileName = isPrivacy ? privacyPdfName.value : termsPdfName.value;
  pdfDialogTitle.value = isPrivacy ? locale('PRIVACY_POLICY') : locale('TERMS_OF_SERVICE');
  pdfDialogUrl.value = `/legal/${fileName}`;
  pdfDialogDownloadName.value = fileName;
  pdfDialogOpen.value = true;
}

async function copySupportEmail(): Promise<void> {
  try {
    await navigator.clipboard.writeText(supportEmail);
    copiedEmail.value = true;
    setTimeout(() => {
      copiedEmail.value = false;
    }, 1800);
  } catch {
    window.location.href = `mailto:${supportEmail}`;
  }
}

async function runDiagnose(): Promise<void> {
  await vhApp.diagnose();
}

async function runCheckForUpdate(): Promise<void> {
  if (isCheckingUpdate.value) return;
  try {
    isCheckingUpdate.value = true;
    await vhApp.checkForUpdate();
  } finally {
    isCheckingUpdate.value = false;
  }
}
</script>

<template>
  <v-sheet>
    <app-bar />

    <div class="isla-support-list">
      <!-- Contact email -->
      <div class="isla-support-card">
        <div class="isla-support-card__main">
          <v-icon icon="mdi-email-outline" size="20" class="isla-support-card__icon" />
          <div class="isla-support-card__text">
            <div class="isla-support-card__title">{{ locale('CONTACT_EMAIL') }}</div>
            <a :href="`mailto:${supportEmail}`" class="isla-support-card__sub notranslate" translate="no">
              {{ supportEmail }}
            </a>
          </div>
        </div>
        <button type="button" class="isla-support-action" @click="copySupportEmail()">
          {{ copiedEmail ? locale('COPIED') : locale('COPY') }}
        </button>
      </div>

      <!-- Run diagnostics -->
      <button type="button" class="isla-support-card is-clickable" @click="runDiagnose()">
        <div class="isla-support-card__main">
          <v-icon icon="mdi-stethoscope" size="20" class="isla-support-card__icon" />
          <div class="isla-support-card__text">
            <div class="isla-support-card__title">{{ locale('DIAGNOSE') }}</div>
          </div>
        </div>
        <v-icon :icon="Util.getLocalizedRightChevron()" size="20" class="isla-support-card__chevron" />
      </button>

      <!-- Check for update -->
      <button
        type="button"
        class="isla-support-card is-clickable"
        :disabled="isCheckingUpdate"
        @click="runCheckForUpdate()"
      >
        <div class="isla-support-card__main">
          <v-icon icon="mdi-update" size="20" class="isla-support-card__icon" />
          <div class="isla-support-card__text">
            <div class="isla-support-card__title">{{ locale('CHECK_FOR_UPDATE') }}</div>
            <div class="isla-support-card__sub">v{{ vhApp.getAppVersion(false) }}</div>
          </div>
        </div>
        <v-progress-circular v-if="isCheckingUpdate" indeterminate size="18" width="2" color="#7D96F8" />
        <v-icon v-else :icon="Util.getLocalizedRightChevron()" size="20" class="isla-support-card__chevron" />
      </button>

      <!-- Privacy Policy PDF (in-app viewer, no local URL exposed) -->
      <button
        type="button"
        class="isla-support-card is-clickable"
        @click="openLegalPdf('privacy')"
      >
        <div class="isla-support-card__main">
          <v-icon icon="mdi-shield-check-outline" size="20" class="isla-support-card__icon" />
          <div class="isla-support-card__text">
            <div class="isla-support-card__title">{{ locale('PRIVACY_POLICY') }}</div>
            <div class="isla-support-card__sub">PDF</div>
          </div>
        </div>
        <v-icon :icon="Util.getLocalizedRightChevron()" size="20" class="isla-support-card__chevron" />
      </button>

      <!-- Terms of Service PDF (in-app viewer, no local URL exposed) -->
      <button
        type="button"
        class="isla-support-card is-clickable"
        @click="openLegalPdf('terms')"
      >
        <div class="isla-support-card__main">
          <v-icon icon="mdi-file-document-outline" size="20" class="isla-support-card__icon" />
          <div class="isla-support-card__text">
            <div class="isla-support-card__title">{{ locale('TERMS_OF_SERVICE') }}</div>
            <div class="isla-support-card__sub">PDF</div>
          </div>
        </div>
        <v-icon :icon="Util.getLocalizedRightChevron()" size="20" class="isla-support-card__chevron" />
      </button>
    </div>

    <LegalPdfDialog
      v-model="pdfDialogOpen"
      :title="pdfDialogTitle"
      :pdf-url="pdfDialogUrl"
      :download-name="pdfDialogDownloadName"
    />
  </v-sheet>
</template>

<style scoped>
.isla-support-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.isla-support-card {
  width: 100%;
  background-color: var(--isla-surface);
  border: 1px solid var(--isla-divider);
  border-radius: 10px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  text-decoration: none;
  text-align: left;
  color: var(--isla-white);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.isla-support-card.is-clickable {
  cursor: pointer;
}

.isla-support-card.is-clickable:hover:not(:disabled) {
  background-color: var(--isla-raised);
  border-color: var(--isla-accent);
}

.isla-support-card:disabled {
  opacity: 0.6;
  cursor: default;
}

.isla-support-card__main {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.isla-support-card__icon {
  color: var(--isla-accent);
  flex: 0 0 auto;
}

.isla-support-card__text {
  min-width: 0;
}

.isla-support-card__title {
  font-size: var(--isla-type-16);
  font-weight: 600;
  color: var(--isla-white);
  line-height: 1.35;
}

.isla-support-card__sub {
  margin-top: 2px;
  font-size: var(--isla-type-12);
  color: var(--isla-text-2);
  text-decoration: none;
  display: inline-block;
}

a.isla-support-card__sub:hover {
  color: var(--isla-accent-bright);
  text-decoration: underline;
}

.isla-support-card__chevron {
  color: var(--isla-text-2);
  flex: 0 0 auto;
}

.isla-support-action {
  border: 1px solid var(--isla-divider);
  background-color: var(--isla-raised);
  color: var(--isla-white);
  border-radius: 6px;
  padding: 6px 12px;
  font-size: var(--isla-type-12);
  font-weight: 600;
  cursor: pointer;
  flex: 0 0 auto;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.isla-support-action:hover {
  border-color: var(--isla-accent);
  background-color: var(--isla-btn-fill);
}
</style>
