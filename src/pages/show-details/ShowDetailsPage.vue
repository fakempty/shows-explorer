<script setup lang="ts">
import { ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { fetchShow, type TvShow } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";
import { WatchlistToggle } from "@/features/manage-watchlist";
import { HttpError } from "@/shared/api";
import { ShowDetails } from "@/widgets/show-details";

type DetailsState =
  | { kind: "loading" | "not-found" | "error" }
  | { kind: "ready"; show: TvShow };

const route = useRoute();
const watchlist = useWatchlistStore();
const state = ref<DetailsState>({ kind: "loading" });
const retry = ref(0);

watch([() => route.params.id, retry], async ([param], _previous, onCleanup) => {
  if (typeof param !== "string" || !/^[1-9]\d*$/.test(param) || !Number.isSafeInteger(Number(param))) {
    state.value = { kind: "not-found" };
    return;
  }

  const id = Number(param);
  const controller = new globalThis.AbortController();
  onCleanup(() => controller.abort());
  state.value = { kind: "loading" };

  try {
    const show = await fetchShow(id, controller.signal);
    if (!controller.signal.aborted) state.value = { kind: "ready", show };
  } catch (error) {
    if (controller.signal.aborted) return;
    if (error instanceof HttpError && error.status === 404) {
      state.value = { kind: "not-found" };
      return;
    }

    const savedShow = watchlist.shows.find((item) => item.id === id);
    state.value = savedShow ? { kind: "ready", show: savedShow } : { kind: "error" };
  }
}, { immediate: true });
</script>

<template>
  <main class="show-details">
    <RouterLink :to="{ name: 'catalog' }" class="show-details__back">Back to catalog</RouterLink>
    <ShowDetails v-if="state.kind === 'ready'" :key="state.show.id" :show="state.show">
      <template #actions>
        <WatchlistToggle :show="state.show" />
      </template>
    </ShowDetails>
    <h1 v-else-if="state.kind === 'not-found'">404 — Show not found</h1>
    <div v-else-if="state.kind === 'error'">
      <p role="alert">Could not load this show.</p>
      <button type="button" @click="retry++">Try again</button>
    </div>
    <p v-else role="status">Loading show…</p>
  </main>
</template>

<style scoped lang="scss">
.show-details {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;

  &__back {
    display: inline-block;
    margin-bottom: 24px;
    color: #93c5fd;
  }
}
</style>
