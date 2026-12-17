import { computed, ref, type Ref } from "vue";
import type { TvShow } from "@/entities/show";

export type RatingSortOrder = "default" | "rating_desc" | "rating_asc";

export interface ShowFiltersState {
  query: string;
  genre: string;
  minRating: number;
  sortBy: RatingSortOrder;
}

export function useShowFilters(shows: Ref<TvShow[]>) {
  const query = ref("");
  const genre = ref("");
  const minRating = ref(0);
  const sortBy = ref<RatingSortOrder>("default");

  const availableGenres = computed(() => {
    const set = new Set<string>();
    for (const show of shows.value) {
      for (const g of show.genres) {
        set.add(g);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  const filteredShows = computed(() => {
    const normalizedQuery = query.value.trim().toLowerCase();

    const matched = shows.value.filter((show) => {
      const matchesQuery =
        !normalizedQuery ||
        show.name.toLowerCase().includes(normalizedQuery);

      const matchesGenre =
        !genre.value || show.genres.includes(genre.value);

      const rating = show.rating?.average ?? 0;
      const matchesRating = rating >= minRating.value;

      return matchesQuery && matchesGenre && matchesRating;
    });

    if (sortBy.value === "default") {
      return matched;
    }

    return [...matched].sort((a, b) => {
      const ratingA = a.rating?.average ?? 0;
      const ratingB = b.rating?.average ?? 0;
      return sortBy.value === "rating_desc"
        ? ratingB - ratingA
        : ratingA - ratingB;
    });
  });

  const hasActiveFilters = computed(
    () =>
      query.value.trim().length > 0 ||
      genre.value.length > 0 ||
      minRating.value > 0 ||
      sortBy.value !== "default",
  );

  function resetFilters() {
    query.value = "";
    genre.value = "";
    minRating.value = 0;
    sortBy.value = "default";
  }

  return {
    query,
    genre,
    minRating,
    sortBy,
    availableGenres,
    filteredShows,
    hasActiveFilters,
    resetFilters,
  };
}