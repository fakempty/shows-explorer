<script setup lang="ts">
import ActionButton from "./ActionButton.vue";

defineProps<{ page: number; hasNext: boolean; label: string }>();
const emit = defineEmits<{ change: [page: number] }>();
</script>

<template>
  <nav
    class="page-controls"
    :aria-label="label"
  >
    <ActionButton
      :disabled="page === 0"
      @click="emit('change', page - 1)"
    >
      Previous
    </ActionButton>
    <span aria-live="polite">
      Page {{ page + 1 }}
    </span>
    <ActionButton
      :disabled="!hasNext"
      @click="emit('change', page + 1)"
    >
      Next
    </ActionButton>
  </nav>
</template>

<style scoped lang="scss">
.page-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--muted);
  font-weight: 600;
}
</style>
