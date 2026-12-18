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

const PAGE_SIZE = 48;
const SEARCH_DEBOUNCE_MS = 350;
const MAX_BATCH_FETCHES = 10;
const VALID_SORT_ORDERS: RatingSortOrder[] = [
  "default",
  "rating_desc",
  "rating_asc",
];

const route = useRoute();
const router = useRouter();

const catalogShows = ref<TvShow[]>([]);
const searchResults = ref<TvShow[]>([]);
const page = ref(0);
const nextApiPage = ref(0);
const apiExhausted = ref(false);
const isLoading = ref(false);
const errorMessage = ref<string | null>(null);

let activeController: globalThis.AbortController | null = null;
let debounceTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
let isSyncingFromRoute = false;
let isUnmounted = false;

const isSearchMode = computed(() => query.value.trim().length > 0);
const sourceShows = computed(() =>
  isSearchMode.value ? searchResults.value : catalogShows.value,
);

const {
  query,
  genre,
  minRating,
  sortBy,
  availableGenres,
  filteredShows,
  hasActiveFilters,
  resetFilters: resetFilterState,
} = useShowFilters(sourceShows);

const pagedShows = computed(() => {
  const start = page.value * PAGE_SIZE;
  return filteredShows.value.slice(start, start + PAGE_SIZE);
});

const hasNextPage = computed(() => {
  const neededForNext = (page.value + 1) * PAGE_SIZE;
  if (filteredShows.value.length > neededForNext) {
    return true;
  }
  return !isSearchMode.value && !apiExhausted.value;
});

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
  if (page.value > 0) {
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

function appendUniqueShows(existing: TvShow[], incoming: TvShow[]): TvShow[] {
  const seen = new Set(existing.map((show) => show.id));
  const merged = [...existing];
  for (const show of incoming) {
    if (!seen.has(show.id)) {
      seen.add(show.id);
      merged.push(show);
    }
  }
  return merged;
}

async function ensureCatalogBuffer(controller: globalThis.AbortController) {
  const neededCount = (page.value + 1) * PAGE_SIZE + 1;
  let fetches = 0;

  while (
    filteredShows.value.length < neededCount &&
    !apiExhausted.value &&
    fetches < MAX_BATCH_FETCHES
  ) {
    if (isUnmounted || controller.signal.aborted) {
      return;
    }

    try {
      const batch = await fetchShows(nextApiPage.value, controller.signal);
      if (isUnmounted || controller.signal.aborted) {
        return;
      }

      if (batch.length === 0) {
        apiExhausted.value = true;
        return;
      }

      catalogShows.value = appendUniqueShows(catalogShows.value, batch);
      nextApiPage.value += 1;
      fetches += 1;
    } catch (err) {
      if (isUnmounted || controller.signal.aborted) {
        return;
      }
      if (getHttpStatus(err) === 404) {
        apiExhausted.value = true;
        return;
      }
      throw err;
    }
  }
}

async function fetchCatalogData() {
  activeController?.abort();
  const controller = new globalThis.AbortController();
  activeController = controller;

  isLoading.value = true;
  errorMessage.value = null;

  const trimmed = query.value.trim();

  try {
    if (trimmed) {
      const data = await searchShows(trimmed, controller.signal);
      if (isUnmounted || controller.signal.aborted) {
        return;
      }
      searchResults.value = data;
    } else {
      await ensureCatalogBuffer(controller);
    }
  } catch (err) {
    if (isUnmounted || controller.signal.aborted) {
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
  if (nextPage < 0 || nextPage === page.value) {
    return;
  }
  page.value = nextPage;
  void syncUrlQuery();
  if (!isSearchMode.value) {
    scheduleCatalogFetch(true);
  }
}

function handleResetFilters() {
  resetFilterState();
  page.value = 0;
  void syncUrlQuery();
  scheduleCatalogFetch(true);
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
  page.value = 0;
  void syncUrlQuery();
  if (!isSearchMode.value) {
    scheduleCatalogFetch(true);
  }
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
        v-for="n in 12"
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
          Found {{ filteredShows.length }} shows for "{{ query.trim() }}" ·
          Page {{ page + 1 }} ({{ pagedShows.length }} shown)
        </template>
        <template v-else>
          Page {{ page + 1 }} · Showing {{ pagedShows.length }} of
          {{ filteredShows.length }} loaded shows
        </template>
      </p>

      <div
        v-if="pagedShows.length === 0"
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
            v-for="show in pagedShows"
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
    color: #9aa2b2;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 16px;

    @media (max-width: 1200px) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    @media (max-width: 768px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    @media (max-width: 520px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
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
    color: #cbd2e1;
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

/* equal-card-body-fix */
.shows-catalog__item {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.shows-catalog__link {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  height: 100%;
}
</style>