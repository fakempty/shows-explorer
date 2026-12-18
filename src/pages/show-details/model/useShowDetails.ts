import { ref, watch } from "vue";
import { fetchShow, parseShowId, type TvShow } from "@/entities/show";
import { useWatchlistStore } from "@/entities/watchlist";
import { HttpError } from "@/shared/api";

type DetailsState =
  | { kind: "loading" | "not-found" | "error" }
  | { kind: "ready"; show: TvShow };

export function useShowDetails(showId: () => unknown) {
  const watchlist = useWatchlistStore();
  const state = ref<DetailsState>({ kind: "loading" });
  const retryCount = ref(0);

  watch([showId, retryCount], async ([param], _previous, onCleanup) => {
    const id = parseShowId(param);
    if (id === null) {
      state.value = { kind: "not-found" };
      return;
    }

    const controller = new globalThis.AbortController();
    onCleanup(() => controller.abort());
    state.value = { kind: "loading" };

    try {
      const show = await fetchShow(id, controller.signal);
      if (!controller.signal.aborted) state.value = { kind: "ready", show };
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof HttpError && error.status === 404) {
        state.value = { kind: "not-found" };
        return;
      }

      const savedShow = watchlist.shows.find((item) => item.id === id);
      state.value = savedShow ? { kind: "ready", show: savedShow } : { kind: "error" };
    }
  }, { immediate: true });

  function retry(): void {
    retryCount.value++;
  }

  return { state, retry };
}
