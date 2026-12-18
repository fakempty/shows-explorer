<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { fetchShow, type TvShow } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";
import { ActionButton } from "@/shared/ui";

const props = defineProps<{ show: TvShow }>();
const watchlist = useWatchlistStore();
const isSaved = computed(() => watchlist.hasShow(props.show.id));
const pending = ref(false);
const failed = ref(false);
const label = computed(() => {
  if (pending.value) return "Adding…";
  if (isSaved.value) return "Remove from Watchlist";
  return failed.value ? "Could not add. Retry" : "Add to Watchlist";
});

let request: globalThis.AbortController | undefined;

watch(() => props.show.id, (_, __, onCleanup) => {
  pending.value = false;
  failed.value = false;
  onCleanup(() => request?.abort());
}, { immediate: true });

async function toggle(): Promise<void> {
  if (pending.value) return;
  const id = props.show.id;
  if (isSaved.value) {
    watchlist.removeShow(id);
    return;
  }

  request = new globalThis.AbortController();
  const { signal } = request;
  pending.value = true;
  failed.value = false;

  try {
    const show = await fetchShow(id, signal);
    if (signal.aborted) return;
    if (show.id !== id) {
      failed.value = true;
      return;
    }
    watchlist.addShow(show);
  } catch {
    if (!signal.aborted) failed.value = true;
  } finally {
    if (!signal.aborted) pending.value = false;
  }
}
</script>

<template>
  <ActionButton
    class="watchlist-toggle"
    :class="{ 'watchlist-toggle--saved': isSaved }"
    :secondary="isSaved"
    :aria-label="label + ': ' + show.name"
    :pending="pending"
    aria-live="polite"
    @click="toggle"
  >
    {{ label }}
  </ActionButton>
</template>
