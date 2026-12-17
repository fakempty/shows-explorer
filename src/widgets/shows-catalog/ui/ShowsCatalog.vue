<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import {
  fetchShows,
  searchShows,
  ShowCard,
  type TvShow,
} from "@/entities/show";
import { ShowFiltersBar, useShowFilters } from "@/features/filter-shows";
import { WatchlistToggle } from "@/features/manage-watchlist";

const SEARCH_DEBOUNCE_MS = 350;

const shows = ref<TvShow[]>([]);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

let activeController: AbortController | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let isUnmounted = false;

const {
  query,
  genre,
  minRating,
  sortBy,
  availableGenres,
  filteredShows,
  hasActiveFilters,
  resetFilters,
} = useShowFilters(shows);

const isSearchMode = computed(() => query.value.trim().length > 0);

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    return typeof status === "number" ? status : undefined;
  }
  return undefined;
}

async function fetchCatalogData() {
  activeController?.abort();
  const controller = new AbortController();
  activeController = controller;

  isLoading.value = true;
  errorMessage.value = null;

  const trimmed = query.value.trim();

  try {
    const data = trimmed
      ? await searchShows(trimmed, controller.signal)
      : await fetchShows(0, controller.signal);

    if (isUnmounted || controller.signal.aborted) {
      return;
    }

    shows.value = data;
  } catch (err) {
    if (isUnmounted || controller.signal.aborted) {
      return;
    }

    if (getHttpStatus(err) === 404 && !trimmed) {
      shows.value = [];
      return;
    }

    errorMessage.value =
      err instanceof Error ? err.message : "Failed to load shows catalog";
  } finally {
    if (!isUnmounted && activeController === controller) {
      isLoading.value = false;
    }
  }
}

function scheduleCatalogFetch(immediate = false) {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  if (immediate) {
    void fetchCatalogData();
    return;
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void fetchCatalogData();
  }, SEARCH_DEBOUNCE_MS);
}

watch(
  query,
  () => {
    scheduleCatalogFetch(false);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  isUnmounted = true;
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  activeController?.abort();
});
</script>

<template>
  <section class="shows-catalog">
    <ShowFiltersBar
      v-model:query="query"
      v-model:genre="genre"
      v-model:min-rating="minRating"
      v-model:sort-by="sortBy"
      :genres="availableGenres"
      :has-active-filters="hasActiveFilters"
      @reset="resetFilters"
    />

    <div
      v-if="isLoading"
      class="shows-catalog__grid"
      aria-busy="true"
    >
      <div
        v-for="n in 8"
        :key="n"
        class="shows-catalog__skeleton"
      />
    </div>

    <div
      v-else-if="errorMessage"
      class="shows-catalog__state"
      role="alert"
    >
      <p class="shows-catalog__message">
        {{ errorMessage }}
      </p>
      <button
        type="button"
        class="shows-catalog__retry"
        @click="scheduleCatalogFetch(true)"
      >
        Try again
      </button>
    </div>

    <template v-else>
      <p class="shows-catalog__count">
        <template v-if="isSearchMode">
          Found {{ filteredShows.length }} shows for "{{ query.trim() }}"
        </template>
        <template v-else>
          Showing {{ filteredShows.length }} of {{ shows.length }} shows
        </template>
      </p>

      <div
        v-if="filteredShows.length === 0"
        class="shows-catalog__state"
      >
        <p class="shows-catalog__message">
          No shows match the selected search or filters.
        </p>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="shows-catalog__retry"
          @click="resetFilters"
        >
          Reset filters
        </button>
      </div>

      <div
        v-else
        class="shows-catalog__grid"
      >
        <div
          v-for="show in filteredShows"
          :key="show.id"
          class="shows-catalog__item"
        >
          <RouterLink
            :to="{ name: 'show-details', params: { id: show.id } }"
            class="shows-catalog__link"
          >
            <ShowCard :show="show" />
          </RouterLink>
          <WatchlistToggle :show="show" />
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
.shows-catalog {
  &__count {
    margin: 0 0 16px;
    font-size: 0.9rem;
    color: #9aa2b2;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 16px;
  }

  &__link {
    text-decoration: none;
    color: inherit;
    display: block;
  }

  &__item {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
  }

  &__skeleton {
    aspect-ratio: 2 / 3;
    border-radius: 10px;
    background: #232732;
    animation: pulse 1.2s infinite ease-in-out;
  }

  &__state {
    padding: 32px 16px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  &__message {
    margin: 0;
    color: #cbd2e1;
  }

  &__retry {
    padding: 8px 16px;
    border-radius: 8px;
    border: none;
    background: #3b82f6;
    color: #fff;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: #2563eb;
    }
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.55;
  }
  50% {
    opacity: 0.95;
  }
}
</style>