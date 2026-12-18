import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { TvShow } from "@/entities/show/@x/watchlist";

const storageKey = "shows-explorer:watchlist";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isShow(value: unknown): value is TvShow {
  if (!isRecord(value)) return false;

  const { id, name, genres, rating, image, summary, status, premiered } = value;
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0
    && typeof name === "string"
    && Array.isArray(genres) && genres.every((genre) => typeof genre === "string")
    && isRecord(rating) && (rating.average === null || typeof rating.average === "number")
    && (image === null || (isRecord(image)
      && typeof image.medium === "string" && typeof image.original === "string"))
    && (summary === null || typeof summary === "string")
    && (status === undefined || typeof status === "string")
    && (premiered == null || typeof premiered === "string");
}

function restoreWatchlist(data: unknown): TvShow[] {
  if (!Array.isArray(data)) return [];

  const shows = new Map<number, TvShow>();
  for (const show of data) {
    if (isShow(show)) shows.set(show.id, show);
  }
  return [...shows.values()];
}

export const useWatchlistStore = defineStore("watchlist", () => {
  const shows = ref<TvShow[]>([]);
  const ids = computed(() => new Set(shows.value.map((show) => show.id)));
  const count = computed(() => shows.value.length);

  function hasShow(id: number): boolean {
    return ids.value.has(id);
  }

  function addShow(show: TvShow): void {
    if (!hasShow(show.id)) shows.value = [...shows.value, show];
  }

  function removeShow(id: number): void {
    if (hasShow(id)) shows.value = shows.value.filter((show) => show.id !== id);
  }

  return { shows, count, hasShow, addShow, removeShow };
}, {
  persist: { key: storageKey, field: "shows", restore: restoreWatchlist },
});
