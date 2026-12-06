<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import type { TvShow } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";
import { WatchlistToggle } from "@/features/manage-watchlist";
import { httpGet } from "@/shared/api";

const route = useRoute();
const watchlist = useWatchlistStore();
const show = ref<TvShow | null>(null);
const errorMessage = ref("");

watch(() => route.params.id, async (param, _previous, onCleanup) => {
  show.value = null;
  errorMessage.value = "";

  if (typeof param !== "string" || !/^[1-9]\d*$/.test(param) || !Number.isSafeInteger(Number(param))) {
    errorMessage.value = "Show not found.";
    return;
  }

  const id = Number(param);
  const savedShow = watchlist.shows.find((item) => item.id === id);
  if (savedShow) {
    show.value = savedShow;
    return;
  }

  const controller = new globalThis.AbortController();
  onCleanup(() => controller.abort());

  try {
    const result = await httpGet<TvShow>("/shows/" + id, controller.signal);
    if (!controller.signal.aborted) show.value = result;
  } catch {
    if (!controller.signal.aborted) errorMessage.value = "Could not load this show.";
  }
}, { immediate: true });
</script>

<template>
  <main class="show-details">
    <template v-if="show">
      <h1>{{ show.name }}</h1>
      <WatchlistToggle :show="show" />
    </template>
    <p
      v-else-if="errorMessage"
      role="alert"
    >
      {{ errorMessage }}
    </p>
    <p
      v-else
      role="status"
    >
      Loading show…
    </p>
  </main>
</template>

<style scoped lang="scss">
.show-details {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;
}
</style>
