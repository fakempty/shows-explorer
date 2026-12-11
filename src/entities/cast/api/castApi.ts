import { httpGet } from "@/shared/api";
import type { CastMember } from "../model/types";

export function fetchShowCast(showId: number, signal?: AbortSignal): Promise<CastMember[]> {
  return httpGet<CastMember[]>(`/shows/${showId}/cast`, signal);
}
