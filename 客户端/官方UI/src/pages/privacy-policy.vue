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

// Mobile 3-page onboarding pager state
const activeStep = ref(0);
let touchStartX = 0;

function nextStep(): void {
  if (activeStep.value < cards.value.length - 1) {
    activeStep.value++;
  }
}

function prevStep(): void {
  if (activeStep.value > 0) {
    activeStep.value--;
  }
}

function onTouchStart(e: TouchEvent): void {
  touchStartX = e.touches[0]?.clientX ?? 0;
}

function onTouchEnd(e: TouchEvent): void {
  const endX = e.changedTouches[0]?.clientX ?? 0;
  const delta = endX - touchStartX;
  if (Math.abs(delta) < 40) return;
  if (delta < 0) nextStep();
  else prevStep();
}

const nextLabel = computed(() => (isChinese.value ? '下一步' : 'Next'));

async function onAccept(): Promise<void> {
  emit('accept');
  if (router.currentRoute.value.path === '/privacy-policy') {
    await router.push({ name: 'HOME' });
  }
}
</script>

<template>
  <div class="isla-consent">
    <!-- Desktop 3-card layout (>= 680px) -->
    <div class="isla-consent__desktop">
      <header class="isla-consent__header">
        <IslaWordmark :size="36" />
        <h1 class="isla-consent__title">{{ locale('CONSENT_HERO_TITLE') }}</h1>
        <p class="isla-consent__subtitle">{{ locale('CONSENT_HERO_SUBTITLE') }}</p>
      </header>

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

    <!-- Mobile 3-page step layout (< 680px) -->
    <div
      class="isla-consent__mobile"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <header class="isla-mobile-consent__top">
        <IslaWordmark :size="28" />
        <span class="isla-mobile-consent__step">{{ activeStep + 1 }} / {{ cards.length }}</span>
      </header>

      <main class="isla-mobile-consent__stage">
        <div class="isla-mobile-consent__media">
          <img
            :src="cards[activeStep].image"
            :alt="cards[activeStep].title"
            class="isla-mobile-consent__img"
          />
        </div>
        <h1 class="isla-mobile-consent__title">{{ cards[activeStep].title }}</h1>
        <p class="isla-mobile-consent__desc">{{ cards[activeStep].desc }}</p>
      </main>

      <footer class="isla-mobile-consent__bottom">
        <!-- Page dots -->
        <div class="isla-mobile-consent__dots" role="tablist">
          <button
            v-for="(card, idx) in cards"
            :key="card.key"
            type="button"
            class="isla-mobile-consent__dot"
            :class="{ 'is-active': idx === activeStep }"
            :aria-label="`Step ${idx + 1}`"
            @click="activeStep = idx"
          />
        </div>

        <!-- Legal PDF links shown on the final (3rd) page -->
        <p v-if="activeStep === cards.length - 1" class="isla-consent__legal">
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

        <button
          v-if="activeStep < cards.length - 1"
          type="button"
          class="isla-consent__accept is-full"
          @click="nextStep()"
        >
          {{ nextLabel }}
        </button>
        <button
          v-else
          type="button"
          class="isla-consent__accept is-full"
          @click="onAccept()"
        >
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

.isla-consent__desktop {
  width: 100%;
  max-width: 880px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.isla-consent__mobile {
  display: none;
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

.isla-consent__accept.is-full {
  width: 100%;
  min-width: 0;
}

.isla-consent__accept:hover {
  background-color: var(--isla-btn-hover);
}

.isla-consent__accept:active {
  transform: scale(0.98);
}

/* Mobile 3-page presentation (< 680px) */
@media (max-width: 679px) {
  .isla-consent {
    padding: 24px 22px 28px;
    align-items: stretch;
  }

  .isla-consent__desktop {
    display: none;
  }

  .isla-consent__mobile {
    width: 100%;
    min-height: calc(100vh - 52px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .isla-mobile-consent__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 6px;
  }

  .isla-mobile-consent__step {
    font-size: var(--isla-type-12);
    color: var(--isla-text-2);
    font-variant-numeric: tabular-nums;
  }

  .isla-mobile-consent__stage {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 20px 0;
    gap: 16px;
  }

  .isla-mobile-consent__media {
    width: 100%;
    max-width: 320px;
    aspect-ratio: 4 / 3;
    background-color: var(--isla-surface);
    border: 1px solid var(--isla-divider);
    border-radius: 16px;
    padding: 22px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .isla-mobile-consent__img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  .isla-mobile-consent__title {
    margin-top: 8px;
    font-size: var(--isla-type-24);
    font-weight: 600;
    color: var(--isla-white);
    line-height: 1.3;
  }

  .isla-mobile-consent__desc {
    max-width: 310px;
    font-size: var(--isla-type-14);
    color: var(--isla-text-2);
    line-height: 1.65;
  }

  .isla-mobile-consent__bottom {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding-bottom: 6px;
  }

  .isla-mobile-consent__dots {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .isla-mobile-consent__dot {
    width: 8px;
    height: 8px;
    border-radius: 999px;
    border: 0;
    padding: 0;
    background-color: var(--isla-divider);
    cursor: pointer;
    transition: width 0.2s ease, background-color 0.2s ease;
  }

  .isla-mobile-consent__dot.is-active {
    width: 24px;
    background-color: var(--isla-accent-bright);
  }
}
</style>
