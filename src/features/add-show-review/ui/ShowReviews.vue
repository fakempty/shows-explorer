<script setup lang="ts">
import { computed, ref } from "vue";
import { useReviewStore } from "../model/reviewStore";

const props = defineProps<{ showId: number }>();
const store = useReviewStore();
const reviews = computed(() => store.byShow[props.showId] ?? []);
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const author = ref("");
const rating = ref<number | "">("");
const text = ref("");
const error = ref("");
const status = ref("");

function submitReview(): void {
  status.value = "";
  const draft = { author: author.value, rating: Number(rating.value), text: text.value };
  const result = store.addReview(props.showId, draft);
  if (result === "invalid") {
    error.value = "Enter your name, a whole-number rating from 1 to 10, and a review.";
    return;
  }

  error.value = "";
  status.value = result === "saved" ? "Review added." : "Review added for this session. Browser storage is unavailable.";
  author.value = "";
  rating.value = "";
  text.value = "";
}
</script>

<template>
  <section class="reviews" aria-labelledby="reviews-heading">
    <h2 id="reviews-heading">Reviews</h2>
    <form class="reviews__form" @submit.prevent="submitReview">
      <label>
        Name
        <input v-model="author" name="author" autocomplete="name" required>
      </label>
      <label>
        Rating (1–10)
        <input v-model.number="rating" name="rating" type="number" min="1" max="10" step="1" required>
      </label>
      <label>
        Review
        <textarea v-model="text" name="review" rows="4" required />
      </label>
      <button type="submit">Add review</button>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="status" role="status">{{ status }}</p>
    </form>

    <ul v-if="reviews.length" class="reviews__list">
      <li v-for="review in reviews" :key="review.id">
        <h3>{{ review.author }}</h3>
        <p class="reviews__meta">
          {{ review.rating }}/10 ·
          <time :datetime="new Date(review.createdAt).toISOString()">{{ dateFormat.format(review.createdAt) }}</time>
        </p>
        <p class="reviews__text">{{ review.text }}</p>
      </li>
    </ul>
    <p v-else>No reviews yet.</p>
  </section>
</template>

<style scoped lang="scss">
.reviews {
  margin-top: 32px;
  max-width: 720px;

  &__form, label {
    display: grid;
    gap: 8px;
  }

  &__form { gap: 14px; }

  input, textarea {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #64748b;
    border-radius: 6px;
    background: #1e293b;
    color: inherit;
    font: inherit;
  }

  button {
    justify-self: start;
    border: 1px solid #60a5fa;
    border-radius: 8px;
    padding: 8px 12px;
    background: #1d4ed8;
    color: #fff;
    font: inherit;
    cursor: pointer;
  }

  &__list {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;

    li {
      padding: 14px;
      border-radius: 8px;
      background: #1e293b;
      overflow-wrap: anywhere;
    }
  }

  h3, &__meta { margin: 0 0 4px; }

  &__meta { color: #cbd5e1; }

  &__text {
    margin: 8px 0 0;
    white-space: pre-wrap;
  }
}
</style>
