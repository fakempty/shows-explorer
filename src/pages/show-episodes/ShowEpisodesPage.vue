<script setup lang="ts">
import { RouterLink, useRoute } from "vue-router";
import { useShowEpisodes } from "./model/useShowEpisodes";

const route = useRoute();
const { showId, state, seasons, retry } = useShowEpisodes(() => route.params.id);
</script>

<template>
  <main class="show-episodes">
    <RouterLink
      class="show-episodes__back"
      :to="showId !== null && state.kind !== 'not-found'
        ? { name: 'show-details', params: { id: showId } }
        : { name: 'catalog' }"
    >
      {{ showId !== null && state.kind !== 'not-found' ? "Back to show details" : "Back to catalog" }}
    </RouterLink>

    <h1 v-if="state.kind === 'not-found'">
      404 — Show not found
    </h1>
    <template v-else>
      <h1>Episodes</h1>

      <p
        v-if="state.kind === 'loading'"
        role="status"
      >
        Loading episodes…
      </p>
      <div v-else-if="state.kind === 'error'">
        <p role="alert">
          Could not load episodes.
        </p>
        <button
          type="button"
          class="show-episodes__retry"
          @click="retry"
        >
          Try again
        </button>
      </div>
      <p v-else-if="seasons.length === 0">
        No episodes available.
      </p>
      <template v-else>
        <section
          v-for="[season, episodes] in seasons"
          :key="season"
          :aria-labelledby="'season-' + season"
        >
          <h2 :id="'season-' + season">
            Season {{ season }}
          </h2>
          <ul class="show-episodes__list">
            <li
              v-for="episode in episodes"
              :key="episode.id"
              class="show-episodes__episode"
            >
              <span>
                {{ episode.number === null ? episode.name : episode.number + '. ' + episode.name }}
              </span>
              <time
                v-if="episode.airdate"
                :datetime="episode.airdate"
              >
                {{ episode.airdate }}
              </time>
            </li>
          </ul>
        </section>
      </template>
    </template>
  </main>
</template>

<style scoped lang="scss">
.show-episodes {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px;

  &__back {
    color: var(--link);
  }

  &__list {
    display: grid;
    gap: 8px;
    padding: 0;
    list-style: none;
  }

  &__episode {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px 16px;
    padding: 12px 16px;
    background: var(--surface);
    border-radius: 8px;
    overflow-wrap: anywhere;

    time {
      color: var(--muted);
    }
  }

  &__retry {
    padding: 8px 12px;
    border: 1px solid #60a5fa;
    border-radius: 8px;
    background: #1d4ed8;
    color: white;
    font: inherit;
    cursor: pointer;
  }
}
</style>
