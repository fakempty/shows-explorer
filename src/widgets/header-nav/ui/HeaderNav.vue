<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useWatchlistStore } from "@/entities/watchlist";
import { ThemePreferences } from "@/features/theme-preferences";

const watchlist = useWatchlistStore();
</script>

<template>
  <header class="header">
    <nav
      class="header__nav"
      aria-label="Main navigation"
    >
      <RouterLink
        :to="{ name: 'catalog' }"
        class="header__link"
        exact-active-class="header__link--active"
      >
        Catalog
      </RouterLink>
      <RouterLink
        :to="{ name: 'watchlist' }"
        class="header__link"
        exact-active-class="header__link--active"
      >
        Watchlist <span
          class="header__badge"
          aria-live="polite"
        >{{ watchlist.count }}</span>
      </RouterLink>
      <ThemePreferences />
    </nav>
  </header>
</template>

<style scoped lang="scss">
.header {
  background: var(--header);
  border-bottom: 1px solid var(--border);

  &__nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    max-width: 1280px;
    margin: 0 auto;
    padding: 12px 16px;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 8px;
    color: var(--muted);
    font-weight: 600;
    text-decoration: none;

    &:hover,
    &--active {
      background: var(--highlight);
      color: var(--text);
    }
  }

  &__badge {
    min-width: 24px;
    padding: 2px 6px;
    border-radius: 999px;
    background: #bfdbfe;
    color: #172554;
    font-size: 0.75rem;
    text-align: center;
  }
}
</style>
