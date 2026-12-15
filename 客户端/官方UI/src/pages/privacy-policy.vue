<script setup lang="ts">
import { computed, ref } from 'vue';
import { VpnHoodApp } from '@/services/VpnHoodApp';
import i18n from '@/locales/i18n';
import router from '@/services/router';
import IslaWordmark from '@/components/IslaWordmark.vue';
import LegalPdfDialog from '@/components/LegalPdfDialog.vue';

const vhApp = VpnHoodApp.instance;
const locale = i18n.global.t;

const emit = defineEmits<{
  (e: 'accept'): void;
}>();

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

const cards = computed(() => [
  {
    key: 'local-config',
    image: '/illustrations/consent-local-config.svg',
    title: locale('CONSENT_CARD_1_TITLE'),
    desc: locale('CONSENT_CARD_1_DESC'),
  },
  {
    key: 'encryption',
    image: '/illustrations/consent-encryption.svg',
    title: locale('CONSENT_CARD_2_TITLE'),
    desc: locale('CONSENT_CARD_2_DESC'),
  },
  {
    key: 'speed',
    image: '/illustrations/consent-speed.svg',
    title: locale('CONSENT_CARD_3_TITLE'),
    desc: locale('CONSENT_CARD_3_DESC'),
  },
]);

async function onAccept(): Promise<void> {
  emit('accept');
  if (router.currentRoute.value.path === '/privacy-policy') {
    await router.push({ name: 'HOME' });
  }
}
</script>

<template>
  <div class="isla-consent">
    <div class="isla-consent__inner">
      <!-- Brand wordmark & intro -->
      <header class="isla-consent__header">
        <IslaWordmark :size="36" />
        <h1 class="isla-consent__title">{{ locale('CONSENT_HERO_TITLE') }}</h1>
        <p class="isla-consent__subtitle">{{ locale('CONSENT_HERO_SUBTITLE') }}</p>
      </header>

      <!-- Three illustrated feature & privacy cards -->
      <section class="isla-consent__grid">
        <article v-for="card in cards" :key="card.key" class="isla-consent-card">
          <div class="isla-consent-card__media">
            <img :src="card.image" :alt="card.title" class="isla-consent-card__img" />
          </div>
          <div class="isla-consent-card__body">
            <h2 class="isla-consent-card__title">{{ card.title }}</h2>
            <p class="isla-consent-card__desc">{{ card.desc }}</p>
          </div>
        </article>
      </section>

      <!-- Legal PDF links & primary accept button -->
      <footer class="isla-consent__footer">
        <p class="isla-consent__legal">
          {{ locale('CONSENT_LEGAL_PREFIX') }}
          <button type="button" class="isla-consent__link" @click="openLegalPdf('privacy')">
            {{ locale('PRIVACY_POLICY') }}
          </button>
          {{ locale('CONSENT_LEGAL_AND') }}
          <button type="button" class="isla-consent__link" @click="openLegalPdf('terms')">
            {{ locale('TERMS_OF_SERVICE') }}
          </button>
          {{ locale('CONSENT_LEGAL_SUFFIX') }}
        </p>

        <button type="button" class="isla-consent__accept" @click="onAccept()">
          {{ locale('CONSENT_ACCEPT_BTN') }}
        </button>
      </footer>
    </div>

    <LegalPdfDialog
      v-model="pdfDialogOpen"
      :title="pdfDialogTitle"
      :pdf-url="pdfDialogUrl"
      :download-name="pdfDialogDownloadName"
    />
  </div>
</template>

<style scoped>
.isla-consent {
  min-height: 100vh;
  width: 100%;
  background-color: var(--isla-ink);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 36px;
  box-sizing: border-box;
}

.isla-consent__inner {
  width: 100%;
  max-width: 880px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.isla-consent__header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.isla-consent__title {
  margin-top: 4px;
  font-size: var(--isla-type-24);
  font-weight: 600;
  color: var(--isla-white);
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.isla-consent__subtitle {
  font-size: var(--isla-type-14);
  font-weight: 400;
  color: var(--isla-text-2);
  line-height: 1.55;
  max-width: 560px;
}

.isla-consent__grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.isla-consent-card {
  background-color: var(--isla-surface);
  border: 1px solid var(--isla-divider);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.isla-consent-card__media {
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: #18181d;
  border-bottom: 1px solid var(--isla-divider);
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.isla-consent-card__img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.isla-consent-card__body {
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.isla-consent-card__title {
  font-size: var(--isla-type-16);
  font-weight: 600;
  color: var(--isla-white);
  line-height: 1.35;
}

.isla-consent-card__desc {
  font-size: var(--isla-type-12);
  font-weight: 400;
  color: var(--isla-text-2);
  line-height: 1.6;
}

.isla-consent__footer {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.isla-consent__legal {
  font-size: var(--isla-type-12);
  color: var(--isla-text-2);
  text-align: center;
  line-height: 1.6;
}

.isla-consent__link {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--isla-accent-bright);
  text-decoration: none;
  font-family: inherit;
  font-size: inherit;
  font-weight: 600;
  cursor: pointer;
}

.isla-consent__link:hover {
  text-decoration: underline;
}

.isla-consent__accept {
  min-width: 240px;
  height: 46px;
  padding: 0 32px;
  border: 0;
  border-radius: 999px;
  background-color: var(--isla-btn-fill);
  color: var(--isla-white);
  font-family: var(--isla-font-sans);
  font-size: var(--isla-type-16);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.isla-consent__accept:hover {
  background-color: var(--isla-btn-hover);
}

.isla-consent__accept:active {
  transform: scale(0.98);
}

@media (max-width: 720px) {
  .isla-consent__grid {
    grid-template-columns: 1fr;
  }
}
</style>
