import { ref, watch } from "vue";
import { fetchShowCast, type CastMember } from "@/entities/cast";

export function useShowCast(showId: () => number) {
  const cast = ref<CastMember[]>([]);
  const loading = ref(true);
  const failed = ref(false);

  watch(showId, async (showId, _previous, onCleanup) => {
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

  return { cast, loading, failed };
}
