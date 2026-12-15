<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute, type RouteLocationRaw } from 'vue-router';
import router from '@/services/router';
import { VpnHoodApp } from '@/services/VpnHoodApp';
import i18n from '@/locales/i18n';
import vuetify from '@/theme/vuetify';
import IslaWordmark from '@/components/IslaWordmark.vue';

const vhApp = VpnHoodApp.instance;
const route = useRoute();
const locale = i18n.global.t;

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const closeByKeyboardEscape = (event: KeyboardEvent) => {
  if (event.code === 'Escape') emit('update:modelValue', false);
};

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) window.addEventListener('keydown', closeByKeyboardEscape);
    else window.removeEventListener('keydown', closeByKeyboardEscape);
  }
);

interface NavItem {
  key: string;
  label: string;
  icon: string;
  to: RouteLocationRaw;
  matchPrefixes: string[];
}

const navItems = computed<NavItem[]>(() => [
  {
    key: 'home',
    label: locale('HOME') !== 'HOME' ? locale('HOME') : 'Home',
    icon: 'mdi-home-outline',
    to: { name: 'HOME' },
    matchPrefixes: ['/'],
  },
  {
    key: 'servers',
    label: locale('SERVERS'),
    icon: 'mdi-earth',
    to: { name: 'SERVERS' },
    matchPrefixes: ['/servers'],
  },
  {
    key: 'statistics',
    label: locale('STATISTICS'),
    icon: 'mdi-chart-line',
    to: { name: 'STATISTICS' },
    matchPrefixes: ['/statistics'],
  },
  {
    key: 'settings',
    label: locale('SETTINGS'),
    icon: 'mdi-cog-outline',
    to: { name: 'SETTINGS' },
    matchPrefixes: ['/settings', '/protocols', '/split-tunneling', '/dns'],
  },
  {
    key: 'support',
    label: locale('SUPPORT'),
    icon: 'mdi-help-circle-outline',
    to: { name: 'SUPPORT' },
    matchPrefixes: ['/support'],
  },
]);

function isActive(item: NavItem): boolean {
  if (item.key === 'home') return route.path === '/';
  return item.matchPrefixes.some((prefix) => route.path.startsWith(prefix));
}

async function navigate(item: NavItem): Promise<void> {
  emit('update:modelValue', false);
  if (!isActive(item)) {
    await router.push(item.to);
  }
}
</script>

<template>
  <v-navigation-drawer
    :model-value="props.modelValue"
    :location="vuetify.locale.isRtl.value ? 'right' : 'left'"
    color="navigation-drawer"
    width="260"
    temporary
    disable-route-watcher
    floating
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="isla-drawer">
      <div class="isla-drawer__header">
        <IslaWordmark :size="24" />
      </div>

      <nav class="isla-drawer__nav">
        <button
          v-for="item in navItems"
          :key="item.key"
          type="button"
          class="isla-drawer__item"
          :class="{ 'is-active': isActive(item) }"
          @click="navigate(item)"
        >
          <v-icon :icon="item.icon" size="20" />
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="isla-drawer__footer">
        <span>v{{ vhApp.getAppVersion(false) }}</span>
      </div>
    </div>
  </v-navigation-drawer>
</template>

<style scoped>
.isla-drawer {
  height: 100%;
  background-color: var(--isla-surface);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 24px 0 18px;
}

.isla-drawer__header {
  padding: 4px 22px 20px;
  border-bottom: 1px solid var(--isla-divider);
}

.isla-drawer__nav {
  flex: 1 1 auto;
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.isla-drawer__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  height: 48px;
  padding: 0 22px;
  border: 0;
  background: transparent;
  color: var(--isla-text-2);
  font-family: var(--isla-font-sans);
  font-size: var(--isla-type-16);
  font-weight: 400;
  text-align: left;
  cursor: pointer;
}

.isla-drawer__item.is-active {
  background-color: var(--isla-ink);
  color: var(--isla-white);
  font-weight: 600;
}

.isla-drawer__item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background-color: var(--isla-accent-bright);
}

.isla-drawer__footer {
  padding: 12px 22px 0;
  border-top: 1px solid var(--isla-divider);
  font-size: var(--isla-type-12);
  color: var(--isla-text-2);
  opacity: 0.72;
}
</style>
