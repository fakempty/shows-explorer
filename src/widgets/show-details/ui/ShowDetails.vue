<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { TvShow } from "@/entities/show";
import { ShowReviews } from "@/features/add-show-review";
import ShowCast from "./ShowCast.vue";

const props = defineProps<{ show: TvShow }>();
const poster = computed(() => props.show.image?.original || props.show.image?.medium);
const posterFailed = ref(false);

watch(poster, () => { posterFailed.value = false; });

const summary = computed(() => {
  if (!props.show.summary) return "";
  const template = globalThis.document.createElement("template");
  template.innerHTML = props.show.summary;
  template.content.querySelectorAll("script, style, template").forEach((node) => node.remove());
  template.content.querySelectorAll("br, p, div, li").forEach((node) => node.after(" "));
  return (template.content.textContent ?? "").replace(/\s+/g, " ").trim();
});

const rating = computed(() => props.show.rating?.average?.toFixed(1) ?? "N/A");
</script>

<template>
  <article class="details">
    <div class="details__poster">
      <img
        v-if="poster && !posterFailed"
        :src="poster"
        :alt="show.name + ' poster'"
        @error="posterFailed = true"
      >
      <span v-else>No poster available</span>
    </div>

    <div>
      <h1>{{ show.name }}</h1>
      <dl class="details__metadata">
        <div>
          <dt>Status</dt>
          <dd>{{ show.status || "Unknown" }}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd>{{ rating }}</dd>
        </div>
        <div>
          <dt>Genres</dt>
          <dd>{{ show.genres.join(", ") || "Unlisted" }}</dd>
        </div>
      </dl>
      <p class="details__summary">
        {{ summary || "No description available." }}
      </p>
      <slot name="actions" />
    </div>
  </article>
  <ShowCast :show-id="show.id" />
  <ShowReviews :show-id="show.id" />
</template>

<style scoped lang="scss">
.details {
  overflow-wrap: anywhere;
  display: grid;
  grid-template-columns: minmax(140px, 240px) minmax(0, 1fr);
  align-items: start;
  gap: 28px;

  h1 { margin: 0 0 16px; }

  &__poster {
    display: grid;
    place-items: center;
    overflow: hidden;
    aspect-ratio: 2 / 3;
    border-radius: 10px;
    background: var(--surface);
    color: var(--muted);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__metadata {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;

    dt { color: var(--muted); }
    dd { margin: 2px 0 0; }
  }

  &__summary {
    max-width: 72ch;
    line-height: 1.6;
  }

  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);

    &__poster { width: min(100%, 220px); }
  }
}
</style>
