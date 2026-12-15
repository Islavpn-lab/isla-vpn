<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, type RouteLocationRaw } from 'vue-router';
import router from '@/services/router';
import { VpnHoodApp } from '@/services/VpnHoodApp';
import i18n from '@/locales/i18n';

const vhApp = VpnHoodApp.instance;
const route = useRoute();
const locale = i18n.global.t;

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
  if (!isActive(item)) {
    await router.push(item.to);
  }
}
</script>

<template>
  <aside class="isla-sidebar" aria-label="Primary navigation">
    <nav class="isla-sidebar__nav">
      <button
        v-for="item in navItems"
        :key="item.key"
        type="button"
        class="isla-sidebar__item"
        :class="{ 'is-active': isActive(item) }"
        @click="navigate(item)"
      >
        <v-icon :icon="item.icon" size="20" class="isla-sidebar__icon" />
        <span class="isla-sidebar__label">{{ item.label }}</span>
      </button>
    </nav>

    <div class="isla-sidebar__footer">
      <span class="isla-sidebar__version">v{{ vhApp.getAppVersion(false) }}</span>
    </div>
  </aside>
</template>

<style scoped>
.isla-sidebar {
  width: 220px;
  flex: 0 0 220px;
  height: 100%;
  background-color: var(--isla-surface);
  border-right: 1px solid var(--isla-divider);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 28px 0 18px;
  user-select: none;
}

.isla-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.isla-sidebar__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  height: 46px;
  padding: 0 22px;
  border: 0;
  background: transparent;
  color: var(--isla-text-2);
  font-family: var(--isla-font-sans);
  font-size: var(--isla-type-16);
  font-weight: 400;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.isla-sidebar__item:hover {
  background-color: var(--isla-raised);
  color: var(--isla-white);
}

.isla-sidebar__item.is-active {
  background-color: var(--isla-ink);
  color: var(--isla-white);
  font-weight: 600;
}

.isla-sidebar__item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background-color: var(--isla-accent-bright);
}

.isla-sidebar__icon {
  color: inherit;
  opacity: 0.9;
}

.isla-sidebar__item.is-active .isla-sidebar__icon {
  opacity: 1;
}

.isla-sidebar__label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.isla-sidebar__footer {
  padding: 12px 22px 0;
  border-top: 1px solid var(--isla-divider);
}

.isla-sidebar__version {
  font-size: var(--isla-type-12);
  color: var(--isla-text-2);
  opacity: 0.72;
}
</style>
