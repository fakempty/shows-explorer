<script setup lang="ts">
import { RouterLink } from "vue-router";
import { ShowCard } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";
import { WatchlistToggle } from "@/features/manage-watchlist";

const watchlist = useWatchlistStore();
</script>

<template>
  <main class="watchlist-page">
    <h1>Watchlist</h1>
    <div
      v-if="watchlist.count === 0"
      class="watchlist-page__empty"
    >
      <p>Your watchlist is empty.</p>
      <RouterLink :to="{ name: 'catalog' }">
        Browse the catalog
      </RouterLink>
    </div>
    <ul
      v-else
      class="watchlist-page__grid"
    >
      <li
        v-for="show in watchlist.shows"
        :key="show.id"
        class="watchlist-page__item"
      >
        <RouterLink
          :to="{ name: 'show-details', params: { id: show.id } }"
          class="watchlist-page__card-link"
        >
          <ShowCard :show="show" />
        </RouterLink>
        <WatchlistToggle :show="show" />
      </li>
    </ul>
  </main>
</template>

<style scoped lang="scss">
.watchlist-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px;

  h1 {
    margin: 0 0 20px;
    font-size: 1.75rem;
  }

  &__empty {
    padding: 24px 16px;
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--muted);

    p {
      margin: 0 0 12px;
    }

    a {
      color: var(--link);
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(180px, 100%), 1fr));
    gap: 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 8px;
  }

  &__card-link {
    display: flex;
    flex: 1 1 auto;
    color: inherit;
    text-decoration: none;

    > * {
      flex: 1 1 auto;
      height: 100%;
    }
  }
}
</style>
