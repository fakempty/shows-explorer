<script setup lang="ts">
import ToggleButton from "primevue/togglebutton";
import { watchEffect } from "vue";
import { useThemeStore } from "../model/themeStore";

const theme = useThemeStore();

watchEffect(() => {
  globalThis.document.documentElement.dataset.theme = theme.darkMode ? "dark" : "light";
});
</script>

<template>
  <form
    class="theme"
    aria-label="Appearance"
    @submit.prevent
  >
    <ToggleButton
      v-model="theme.darkMode"
      class="theme__toggle"
      aria-label="Dark mode"
      on-label="Dark"
      off-label="Light"
      :title="theme.darkMode ? 'Switch to light mode' : 'Switch to dark mode'"
    >
      <template #icon>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path
            v-if="theme.darkMode"
            d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"
          />
          <g v-else>
            <circle
              cx="12"
              cy="12"
              r="4"
            />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </g>
        </svg>
      </template>
    </ToggleButton>
  </form>
</template>

<style scoped lang="scss">
.theme {
  margin-left: auto;
  display: flex;

  &__toggle {
    min-width: 88px;
    min-height: 40px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: transparent;
    color: var(--text);
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;

    :deep(span) {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    &:hover { background: var(--highlight); }

    @media (max-width: 400px) {
      min-width: 40px;
      :deep(span span) { display: none; }
    }
  }
}
</style>
