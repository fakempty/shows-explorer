<script setup lang="ts">
import ActionButton from "./ActionButton.vue";

defineProps<{ message: string; actionLabel?: string }>();
const emit = defineEmits<{ action: [] }>();
</script>

<template>
  <div class="state-message">
    <p>
      {{ message }}
    </p>
    <ActionButton
      v-if="actionLabel"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </ActionButton>
  </div>
</template>

<style scoped lang="scss">
.state-message {
  padding: 32px 16px;
  text-align: center;

  p {
    margin: 0;
    color: var(--muted);
  }

  button { margin-top: 12px; }
}
</style>
