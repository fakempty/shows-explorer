<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { CastMember } from "../model/types";

const props = defineProps<{ member: CastMember }>();
const photo = computed(() => props.member.person.image?.medium || props.member.person.image?.original);
const photoFailed = ref(false);

watch(photo, () => { photoFailed.value = false; });
</script>

<template>
  <article class="cast-card">
    <img
      v-if="photo && !photoFailed"
      :src="photo"
      alt=""
      loading="lazy"
      @error="photoFailed = true"
    >
    <span
      v-else
      class="cast-card__placeholder"
    >No photo</span>
    <h3>{{ member.person.name }}</h3>
    <p>{{ member.character.name }}</p>
  </article>
</template>

<style scoped lang="scss">
.cast-card {
  overflow: hidden;
  border-radius: 8px;
  background: var(--surface);

  img, &__placeholder {
    width: 100%;
    aspect-ratio: 2 / 3;
  }

  img {
    display: block;
    object-fit: cover;
  }

  &__placeholder {
    display: grid;
    place-items: center;
    color: var(--muted);
    background: var(--raised);
  }

  h3, p {
    overflow-wrap: anywhere;
    margin: 8px 12px;
  }

  h3 { font-size: 1rem; }

  p { color: var(--muted); }
}
</style>
