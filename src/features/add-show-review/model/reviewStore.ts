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

function restoreReviews(stored: unknown): Record<number, Review[]> {
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return {};
  const reviews: Record<number, Review[]> = {};
  for (const [key, value] of Object.entries(stored)) {
    const showId = Number(key);
    if (/^[1-9]\d*$/.test(key) && Number.isSafeInteger(showId) && Array.isArray(value)) {
      reviews[showId] = value.filter(isReview);
    }
  }
  return reviews;
}

export const useReviewStore = defineStore("show-reviews", () => {
  const byShow = ref<Record<number, Review[]>>({});

  function addReview(showId: number, draft: ReviewDraft): boolean {
    const author = draft.author.trim();
    const text = draft.text.trim();
    if (!Number.isSafeInteger(showId) || showId < 1 || !author || !text || !isRating(draft.rating)) {
      return false;
    }

    const createdAt = Date.now();
    const existing = byShow.value[showId] ?? [];
    const review = { id: `${createdAt}-${existing.length}`, author, text, rating: draft.rating, createdAt };
    byShow.value[showId] = [review, ...existing];

    return true;
  }

  return { byShow, addReview };
}, {
  persist: { key: storageKey, field: "byShow", restore: restoreReviews },
});
