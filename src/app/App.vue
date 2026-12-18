<script setup lang="ts">
import { HeaderNav } from "@/widgets/header-nav";
</script>

<template>
  <HeaderNav />
  <RouterView v-slot="{ Component, route }">
    <Transition name="page">
      <component
        :is="Component"
        :key="route.path"
      />
    </Transition>
  </RouterView>
</template>

<style scoped lang="scss">
@media (prefers-reduced-motion: no-preference) {
  .page-enter-active {
    transition: opacity 160ms ease-out, transform 160ms ease-out;
  }

  .page-enter-from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
