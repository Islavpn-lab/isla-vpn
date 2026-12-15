<script setup lang="ts">
withDefaults(defineProps<{
  size?: number;
}>(), {
  size: 24,
});
</script>

<template>
  <span class="isla-wordmark notranslate" translate="no" dir="ltr" :style="{ fontSize: `${size}px` }">
    <span class="isla-wordmark__brand" translate="no">Isla</span>
    <span class="isla-wordmark__suffix" translate="no">vpn</span>
  </span>
</template>

<style scoped>
.isla-wordmark {
  display: inline-flex;
  align-items: baseline;
  gap: 0.24em;
  font-family: var(--isla-font-sans);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1;
  user-select: none;
}

.isla-wordmark__brand {
  color: var(--isla-white);
}

.isla-wordmark__suffix {
  color: var(--isla-accent);
}
</style>
