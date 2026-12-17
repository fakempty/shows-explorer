import { httpGet } from "@/shared/api";
import type { TvShow, TvShowSearchItem } from "../model/types";

export async function fetchShows(
  page = 0,
  signal?: AbortSignal,
): Promise<TvShow[]> {
  const safePage = Number.isInteger(page) && page >= 0 ? page : 0;
  return httpGet<TvShow[]>(`/shows?page=${safePage}`, signal);
}

export async function searchShows(
  query: string,
  signal?: AbortSignal,
): Promise<TvShow[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return fetchShows(0, signal);
  }
  const data = await httpGet<TvShowSearchItem[]>(
    `/search/shows?q=${encodeURIComponent(trimmed)}`,
    signal,
  );
  return data.map((item) => item.show);
}

export function fetchShow(id: number, signal?: AbortSignal): Promise<TvShow> {
  return httpGet<TvShow>(`/shows/${id}`, signal);
}