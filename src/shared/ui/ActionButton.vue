<script setup lang="ts">
defineProps<{
  disabled?: boolean;
  pending?: boolean;
  secondary?: boolean;
}>();

const emit = defineEmits<{ click: [event: globalThis.MouseEvent] }>();
</script>

<template>
  <button
    type="button"
    class="action-button"
    :class="{ 'action-button--secondary': secondary }"
    :disabled="disabled || pending"
    :aria-busy="pending"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped lang="scss">
.action-button {
  border: 1px solid #60a5fa;
  border-radius: 8px;
  padding: 8px 12px;
  background: #1d4ed8;
  color: #fff;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;

  &--secondary {
    background: var(--surface);
    color: var(--link);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.75;
  }

  &[aria-busy="true"] { cursor: wait; }

  &:hover:not(:disabled) {
    background: #1e40af;
    color: #fff;
  }
}
</style>
