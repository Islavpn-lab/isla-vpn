<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  title: string;
  pdfUrl: string;
  downloadName: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const viewerSrc = computed(() => `${props.pdfUrl}#toolbar=0&navpanes=0&view=FitH`);

function close(): void {
  emit('update:modelValue', false);
}
</script>

<template>
  <v-dialog
    :model-value="props.modelValue"
    max-width="860"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="isla-pdf-modal">
      <header class="isla-pdf-modal__bar">
        <span class="isla-pdf-modal__title">{{ props.title }}</span>
        <div class="isla-pdf-modal__actions">
          <a :href="props.pdfUrl" :download="props.downloadName" class="isla-pdf-modal__btn" :title="props.downloadName">
            <v-icon icon="mdi-download" size="18" />
          </a>
          <button type="button" class="isla-pdf-modal__btn" aria-label="Close" @click="close()">
            <v-icon icon="mdi-close" size="18" />
          </button>
        </div>
      </header>
      <div class="isla-pdf-modal__body">
        <iframe v-if="props.modelValue" :src="viewerSrc" :title="props.title" class="isla-pdf-modal__frame" />
      </div>
    </div>
  </v-dialog>
</template>

<style scoped>
.isla-pdf-modal {
  background-color: var(--isla-surface);
  border: 1px solid var(--isla-divider);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 82vh;
}

.isla-pdf-modal__bar {
  height: 52px;
  padding: 0 18px;
  background-color: var(--isla-surface);
  border-bottom: 1px solid var(--isla-divider);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 0 0 52px;
}

.isla-pdf-modal__title {
  font-size: var(--isla-type-16);
  font-weight: 600;
  color: var(--isla-white);
}

.isla-pdf-modal__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.isla-pdf-modal__btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--isla-divider);
  background-color: var(--isla-raised);
  color: var(--isla-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.isla-pdf-modal__btn:hover {
  border-color: var(--isla-accent);
  background-color: var(--isla-btn-fill);
}

.isla-pdf-modal__body {
  flex: 1 1 auto;
  min-height: 0;
  background-color: var(--isla-ink);
}

.isla-pdf-modal__frame {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
</style>
