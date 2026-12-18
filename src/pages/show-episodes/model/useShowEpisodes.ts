import { computed, ref, watch } from "vue";
import { fetchShowEpisodes, type Episode } from "@/entities/episode";
import { parseShowId } from "@/entities/show";
import { HttpError } from "@/shared/api";

type EpisodesState =
  | { kind: "loading" | "not-found" | "error" }
  | { kind: "ready"; episodes: Episode[] };

export function useShowEpisodes(routeId: () => unknown) {
  const showId = computed(() => parseShowId(routeId()));
  const state = ref<EpisodesState>({ kind: "loading" });
  const retryCount = ref(0);

  watch([showId, retryCount], async ([id], _previous, onCleanup) => {
    if (id === null) {
      state.value = { kind: "not-found" };
      return;
    }

    const controller = new globalThis.AbortController();
    onCleanup(() => controller.abort());
    state.value = { kind: "loading" };

    try {
      const episodes = await fetchShowEpisodes(id, controller.signal);
      if (!controller.signal.aborted) state.value = { kind: "ready", episodes };
    } catch (error) {
      if (!controller.signal.aborted) {
        state.value = { kind: error instanceof HttpError && error.status === 404 ? "not-found" : "error" };
      }
    }
  }, { immediate: true });

  const seasons = computed(() => {
    const episodesBySeason = new Map<number, Episode[]>();
    if (state.value.kind === "ready") {
      for (const episode of state.value.episodes) {
        const episodes = episodesBySeason.get(episode.season);
        if (episodes) episodes.push(episode);
        else episodesBySeason.set(episode.season, [episode]);
      }
    }

    return [...episodesBySeason.entries()].sort(([first], [second]) => first - second);
  });

  function retry(): void {
    retryCount.value++;
  }

  return { showId, state, seasons, retry };
}
