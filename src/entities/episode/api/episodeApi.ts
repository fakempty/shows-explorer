import { httpGet } from "@/shared/api";
import type { Episode } from "../model/types";

export function fetchShowEpisodes(showId: number, signal?: AbortSignal): Promise<Episode[]> {
  return httpGet<Episode[]>(`/shows/${showId}/episodes`, signal);
}
