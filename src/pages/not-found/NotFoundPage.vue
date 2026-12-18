<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<template>
  <main class="not-found">
    <h1>
      404 — Page not found
    </h1>
    <p>The link may be outdated or the address may be incorrect.</p>
    <RouterLink
      class="not-found__link"
      :to="{ name: 'catalog' }"
    >
      Back to catalog
    </RouterLink>
  </main>
</template>

<style scoped lang="scss">
.not-found {
  max-width: 36rem;
  margin: 0 auto;
  padding: clamp(48px, 12vh, 120px) 16px;
  text-align: center;

  h1 {
    margin: 0;
    font-size: clamp(1.5rem, 5vw, 2rem);
  }

  p {
    margin: 12px 0 24px;
    color: var(--muted);
    line-height: 1.5;
  }

  &__link {
    display: inline-block;
    padding: 10px 16px;
    border-radius: 8px;
    background: #1d4ed8;
    color: #fff;
    font-weight: 600;
    text-decoration: none;

    &:hover { background: #1e40af; }

    &:focus-visible {
      outline: 2px solid var(--link);
      outline-offset: 3px;
    }
  }
}
</style>
