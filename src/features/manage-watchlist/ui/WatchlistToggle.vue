<script setup lang="ts">
import { computed } from "vue";
import type { TvShow } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";

const props = defineProps<{ show: TvShow }>();
const watchlist = useWatchlistStore();
const isSaved = computed(() => watchlist.hasShow(props.show.id));
const label = computed(() => isSaved.value ? "Remove from Watchlist" : "Add to Watchlist");

function toggle(): void {
  if (isSaved.value) {
    watchlist.removeShow(props.show.id);
  } else {
    watchlist.addShow(props.show);
  }
}
</script>

<template>
  <button
    type="button"
    class="watchlist-toggle"
    :class="{ 'watchlist-toggle--saved': isSaved }"
    :aria-label="label + ': ' + show.name"
    @click="toggle"
  >
    {{ label }}
  </button>
</template>

<style scoped lang="scss">
.watchlist-toggle {
  border: 1px solid #60a5fa;
  border-radius: 8px;
  padding: 8px 12px;
  background: #1d4ed8;
  color: #fff;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;

  &--saved {
    background: var(--surface);
    color: var(--link);
  }

  &:hover {
    background: #1e40af;
    color: #fff;
  }
}
</style>
