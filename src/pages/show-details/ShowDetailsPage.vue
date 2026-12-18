<script setup lang="ts">
import { RouterLink, useRoute } from "vue-router";
import { WatchlistToggle } from "@/features/manage-watchlist";
import { ShowDetails } from "@/widgets/show-details";
import { useShowDetails } from "./model/useShowDetails";

const route = useRoute();
const { state, retry } = useShowDetails(() => route.params.id);
</script>

<template>
  <main class="show-details">
    <RouterLink
      :to="{ name: 'catalog' }"
      class="show-details__back"
    >Back to catalog</RouterLink>
    <ShowDetails
      v-if="state.kind === 'ready'"
      :key="state.show.id"
      :show="state.show"
    >
      <template #actions>
        <WatchlistToggle :show="state.show" />
        <RouterLink
          class="show-details__episodes"
          :to="{ name: 'show-episodes', params: { id: state.show.id } }"
        >
          View episodes
        </RouterLink>
      </template>
    </ShowDetails>
    <h1 v-else-if="state.kind === 'not-found'">
      404 — Show not found
    </h1>
    <div v-else-if="state.kind === 'error'">
      <p role="alert">
        Could not load this show.
      </p>
      <button
        type="button"
        @click="retry"
      >
        Try again
      </button>
    </div>
    <p
      v-else
      role="status"
    >
      Loading show…
    </p>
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
    color: var(--link);
  }

  &__episodes {
    display: inline-block;
    margin-inline-start: 12px;
    color: var(--link);
  }
}
</style>
