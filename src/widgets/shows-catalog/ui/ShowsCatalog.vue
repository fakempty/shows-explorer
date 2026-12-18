<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import {
  fetchShows,
  searchShows,
  ShowCard,
  type TvShow,
} from "@/entities/show";
import {
  ShowFiltersBar,
  useShowFilters,
  type RatingSortOrder,
} from "@/features/filter-shows";
import { WatchlistToggle } from "@/features/manage-watchlist";

const SEARCH_DEBOUNCE_MS = 350;
const VALID_SORT_ORDERS: RatingSortOrder[] = [
  "default",
  "rating_desc",
  "rating_asc",
];

const route = useRoute();
const router = useRouter();

const shows = ref<TvShow[]>([]);
const page = ref(0);
const hasNextPage = ref(false);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

let activeController: globalThis.AbortController | null = null;
let debounceTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
let isSyncingFromRoute = false;
let isUnmounted = false;

const {
  query,
  genre,
  minRating,
  sortBy,
  availableGenres,
  filteredShows,
  hasActiveFilters,
  resetFilters: resetFilterState,
} = useShowFilters(shows);

const isSearchMode = computed(() => query.value.trim().length > 0);

function getHttpStatus(err: unknown): number | undefined {
  if (typeof err === "object" && err !== null && "status" in err) {
    const status = (err as { status?: unknown }).status;
    return typeof status === "number" ? status : undefined;
  }
  return undefined;
}

function parsePageParam(raw: unknown): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || value.trim() === "") {
    return 0;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseRatingParam(raw: unknown): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || value.trim() === "") {
    return 0;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function parseSortParam(raw: unknown): RatingSortOrder {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (
    typeof value === "string" &&
    VALID_SORT_ORDERS.includes(value as RatingSortOrder)
  ) {
    return value as RatingSortOrder;
  }
  return "default";
}

function getStringParam(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" ? value : "";
}

function buildDesiredQuery(): Record<string, string> {
  const nextQuery: Record<string, string> = {};
  const trimmed = query.value.trim();

  if (trimmed) {
    nextQuery.q = trimmed;
  }
  if (genre.value) {
    nextQuery.genre = genre.value;
  }
  if (minRating.value > 0) {
    nextQuery.minRating = String(minRating.value);
  }
  if (sortBy.value !== "default") {
    nextQuery.sort = sortBy.value;
  }
  if (!trimmed && page.value > 0) {
    nextQuery.page = String(page.value);
  }

  return nextQuery;
}

function isSameQueryRecord(
  a: Record<string, string>,
  b: Record<string, string>,
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) {
    return false;
  }
  return keysA.every((key) => b[key] === a[key]);
}

async function syncUrlQuery() {
  if (isSyncingFromRoute || isUnmounted) {
    return;
  }

  const desired = buildDesiredQuery();
  const current: Record<string, string> = {};

  for (const [key, val] of Object.entries(route.query)) {
    const str = getStringParam(val);
    if (str !== "") {
      current[key] = str;
    }
  }

  if (isSameQueryRecord(current, desired)) {
    return;
  }

  await router.replace({ query: desired });
}

async function fetchCatalogData() {
  activeController?.abort();
  const controller = new globalThis.AbortController();
  activeController = controller;

  isLoading.value = true;
  errorMessage.value = null;

  const trimmed = query.value.trim();
  const targetPage = trimmed ? 0 : page.value;

  try {
    const data = trimmed
      ? await searchShows(trimmed, controller.signal)
      : await fetchShows(targetPage, controller.signal);

    if (isUnmounted || controller.signal.aborted) {
      return;
    }

    shows.value = data;
    hasNextPage.value = !trimmed && data.length > 0;
  } catch (err) {
    if (isUnmounted || controller.signal.aborted) {
      return;
    }

    if (getHttpStatus(err) === 404 && !trimmed) {
      shows.value = [];
      hasNextPage.value = false;
      return;
    }

    hasNextPage.value = false;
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
    globalThis.clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  if (immediate) {
    void fetchCatalogData();
    return;
  }

  debounceTimer = globalThis.setTimeout(() => {
    debounceTimer = null;
    void fetchCatalogData();
  }, SEARCH_DEBOUNCE_MS);
}

function goToPage(nextPage: number) {
  if (isSearchMode.value || nextPage < 0 || nextPage === page.value) {
    return;
  }
  page.value = nextPage;
  void syncUrlQuery();
  scheduleCatalogFetch(true);
}

function handleResetFilters() {
  resetFilterState();
  page.value = 0;
  void syncUrlQuery();
  if (isSearchMode.value) {
    scheduleCatalogFetch(true);
  }
}

watch(
  () => route.query,
  (nextRouteQuery) => {
    isSyncingFromRoute = true;
    query.value = getStringParam(nextRouteQuery.q);
    genre.value = getStringParam(nextRouteQuery.genre);
    minRating.value = parseRatingParam(nextRouteQuery.minRating);
    sortBy.value = parseSortParam(nextRouteQuery.sort);
    page.value = parsePageParam(nextRouteQuery.page);
    isSyncingFromRoute = false;

    scheduleCatalogFetch(true);
  },
  { immediate: true },
);

watch(query, (newVal, oldVal) => {
  if (isSyncingFromRoute) {
    return;
  }
  if (newVal.trim() !== (oldVal ?? "").trim()) {
    page.value = 0;
  }
  void syncUrlQuery();
  scheduleCatalogFetch(false);
});

watch([genre, minRating, sortBy], () => {
  if (isSyncingFromRoute) {
    return;
  }
  void syncUrlQuery();
});

onBeforeUnmount(() => {
  isUnmounted = true;
  if (debounceTimer) {
    globalThis.clearTimeout(debounceTimer);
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
      @reset="handleResetFilters"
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
          Page {{ page + 1 }} · Showing {{ filteredShows.length }} of
          {{ shows.length }} shows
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
          @click="handleResetFilters"
        >
          Reset filters
        </button>
      </div>

      <template v-else>
        <div class="shows-catalog__grid">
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

        <nav
          v-if="!isSearchMode"
          class="shows-catalog__pagination"
          aria-label="Catalog pagination"
        >
          <button
            type="button"
            class="shows-catalog__page-btn"
            :disabled="page === 0"
            @click="goToPage(page - 1)"
          >
            Previous
          </button>
          <span class="shows-catalog__page-info">
            Page {{ page + 1 }}
          </span>
          <button
            type="button"
            class="shows-catalog__page-btn"
            :disabled="!hasNextPage"
            @click="goToPage(page + 1)"
          >
            Next
          </button>
        </nav>
      </template>
    </template>
  </section>
</template>

<style scoped lang="scss">
.shows-catalog {
  &__count {
    margin: 0 0 16px;
    font-size: 0.9rem;
    color: var(--muted);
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
    background: var(--raised);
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
    color: var(--muted);
  }

  &__retry,
  &__page-btn {
    padding: 8px 16px;
    border-radius: 8px;
    border: none;
    background: #3b82f6;
    color: #fff;
    font-weight: 600;
    cursor: pointer;

    &:hover:not(:disabled) {
      background: #2563eb;
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
  }

  &__pagination {
    margin-top: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }

  &__page-info {
    font-size: 0.95rem;
    color: var(--muted);
    font-weight: 600;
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