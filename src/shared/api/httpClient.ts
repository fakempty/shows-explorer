import { TVMAZE_BASE_URL } from "@/shared/config/api";

export class HttpError extends Error {
  constructor(public readonly status: number, statusText: string) {
    super(`HTTP error ${status}: ${statusText}`);
    this.name = "HttpError";
  }
}

export async function httpGet<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${TVMAZE_BASE_URL}${endpoint}`, { signal });
  if (!response.ok) {
    throw new HttpError(response.status, response.statusText);
  }
  return (await response.json()) as T;
}
