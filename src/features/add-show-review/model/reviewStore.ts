import { defineStore } from "pinia";
import { ref } from "vue";

interface ReviewDraft {
  author: string;
  rating: number;
  text: string;
}

interface Review extends ReviewDraft {
  id: string;
  createdAt: number;
}

const storageKey = "shows-explorer:reviews";

function isRating(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 10;
}

function isReview(value: unknown): value is Review {
  if (typeof value !== "object" || value === null) return false;
  const review = value as Record<string, unknown>;
  return typeof review.id === "string"
    && typeof review.author === "string" && !!review.author.trim()
    && isRating(review.rating)
    && typeof review.text === "string" && !!review.text.trim()
    && typeof review.createdAt === "number" && Number.isFinite(review.createdAt)
    && Math.abs(review.createdAt) <= 8.64e15;
}

function readReviews(): Record<number, Review[]> {
  try {
    const stored: unknown = JSON.parse(globalThis.localStorage.getItem(storageKey) ?? "{}");
    if (typeof stored !== "object" || stored === null) return {};
    const reviews: Record<number, Review[]> = {};
    for (const [key, value] of Object.entries(stored)) {
      const showId = Number(key);
      if (/^[1-9]\d*$/.test(key) && Number.isSafeInteger(showId) && Array.isArray(value)) {
        reviews[showId] = value.filter(isReview);
      }
    }
    return reviews;
  } catch {
    return {};
  }
}

export const useReviewStore = defineStore("show-reviews", () => {
  const byShow = ref(readReviews());

  function addReview(showId: number, draft: ReviewDraft): "saved" | "session" | "invalid" {
    const author = draft.author.trim();
    const text = draft.text.trim();
    if (!Number.isSafeInteger(showId) || showId < 1 || !author || !text || !isRating(draft.rating)) {
      return "invalid";
    }

    const createdAt = Date.now();
    const existing = byShow.value[showId] ?? [];
    const review = { id: `${createdAt}-${existing.length}`, author, text, rating: draft.rating, createdAt };
    byShow.value[showId] = [review, ...existing];

    try {
      globalThis.localStorage.setItem(storageKey, JSON.stringify(byShow.value));
      return "saved";
    } catch {
      return "session";
    }
  }

  return { byShow, addReview };
});
