<script setup lang="ts">
import { ref, watch } from "vue";
import { CastCard, fetchShowCast, type CastMember } from "@/entities/cast";

const props = defineProps<{ showId: number }>();
const cast = ref<CastMember[]>([]);
const loading = ref(true);
const failed = ref(false);

watch(() => props.showId, async (showId, _previous, onCleanup) => {
  const controller = new globalThis.AbortController();
  onCleanup(() => controller.abort());
  cast.value = [];
  loading.value = true;
  failed.value = false;

  try {
    const members = await fetchShowCast(showId, controller.signal);
    if (!controller.signal.aborted) cast.value = members;
  } catch {
    if (!controller.signal.aborted) failed.value = true;
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}, { immediate: true });
</script>

<template>
  <section class="cast" aria-labelledby="cast-heading">
    <h2 id="cast-heading">Cast</h2>
    <p v-if="loading" role="status">Loading cast…</p>
    <p v-else-if="failed" role="alert">Could not load the cast.</p>
    <ul v-else-if="cast.length" class="cast__grid">
      <li v-for="member in cast" :key="`${member.person.id}-${member.character.id}`">
        <CastCard :member="member" />
      </li>
    </ul>
    <p v-else>No cast information available.</p>
  </section>
</template>

<style scoped lang="scss">
.cast {
  margin-top: 32px;

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(115px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
}
</style>
