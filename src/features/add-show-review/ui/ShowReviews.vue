<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Textarea from "primevue/textarea";
import { useForm } from "vee-validate";
import { computed, ref } from "vue";
import { reviewSchema } from "../model/reviewSchema";
import { useReviewStore } from "../model/reviewStore";

const props = defineProps<{ showId: number }>();
const store = useReviewStore();
const reviews = computed(() => store.byShow[props.showId] ?? []);
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const status = ref("");
const { errors, defineField, handleSubmit, isSubmitting } = useForm({
  validationSchema: toTypedSchema(reviewSchema),
  initialValues: { author: "", rating: "", text: "" },
});

const [author, authorAttrs] = defineField("author");
const [rating, ratingAttrs] = defineField("rating");
const [text, textAttrs] = defineField("text");

const submitReview = handleSubmit((draft, { resetForm }) => {
  const result = store.addReview(props.showId, draft);
  if (result === "invalid") {
    status.value = "Unable to add this review.";
    return;
  }

  resetForm();
  status.value = result === "saved" ? "Review added." : "Review added for this session. Browser storage is unavailable.";
});
</script>

<template>
  <section
    class="reviews"
    aria-labelledby="reviews-heading"
  >
    <h2 id="reviews-heading">
      Reviews
    </h2>
    <form
      class="reviews__form"
      novalidate
      @input="status = ''"
      @submit="submitReview"
    >
      <div class="reviews__field">
        <label for="review-author">
          Name
        </label>
        <InputText
          id="review-author"
          v-model="author"
          v-bind="authorAttrs"
          name="author"
          autocomplete="name"
          required
          :aria-invalid="!!errors.author"
          :aria-describedby="errors.author ? 'author-error' : undefined"
        />
        <small
          v-if="errors.author"
          id="author-error"
          role="alert"
        >
          {{ errors.author }}
        </small>
      </div>
      <div class="reviews__field">
        <label for="review-rating">
          Rating (1–10)
        </label>
        <InputText
          id="review-rating"
          v-model="rating"
          v-bind="ratingAttrs"
          name="rating"
          type="number"
          min="1"
          max="10"
          step="1"
          required
          :aria-invalid="!!errors.rating"
          :aria-describedby="errors.rating ? 'rating-error' : undefined"
        />
        <small
          v-if="errors.rating"
          id="rating-error"
          role="alert"
        >
          {{ errors.rating }}
        </small>
      </div>
      <div class="reviews__field">
        <label for="review-text">
          Review
        </label>
        <Textarea
          id="review-text"
          v-model="text"
          v-bind="textAttrs"
          name="text"
          rows="4"
          required
          :aria-invalid="!!errors.text"
          :aria-describedby="errors.text ? 'text-error' : undefined"
        />
        <small
          v-if="errors.text"
          id="text-error"
          role="alert"
        >
          {{ errors.text }}
        </small>
      </div>
      <Button
        type="submit"
        label="Add review"
        :disabled="isSubmitting"
      />
      <p
        v-if="status"
        role="status"
      >
        {{ status }}
      </p>
    </form>

    <ul
      v-if="reviews.length"
      class="reviews__list"
    >
      <li
        v-for="review in reviews"
        :key="review.id"
      >
        <h3>{{ review.author }}</h3>
        <p class="reviews__meta">
          {{ review.rating }}/10 ·
          <time :datetime="new Date(review.createdAt).toISOString()">{{ dateFormat.format(review.createdAt) }}</time>
        </p>
        <p class="reviews__text">
          {{ review.text }}
        </p>
      </li>
    </ul>
    <p v-else>
      No reviews yet.
    </p>
  </section>
</template>

<style scoped lang="scss">
.reviews {
  margin-top: 32px;
  max-width: 720px;

  &__form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 10rem;
    gap: 16px;

    @media (max-width: 520px) {
      grid-template-columns: minmax(0, 1fr);
    }

    p { margin: 0; }
  }

  &__field {
    display: grid;
    align-content: start;
    gap: 6px;
    min-width: 0;

    &:has(textarea) { grid-column: 1 / -1; }
  }

  label {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--muted);
  }

  small { color: var(--error); }

  textarea { resize: vertical; }

  input, textarea {
    width: 100%;
    min-width: 0;
    padding: 10px 12px;
    border: 1px solid #64748b;
    border-radius: 8px;
    background: var(--surface);
    color: inherit;
    font: inherit;

    &[aria-invalid="true"] { border-color: var(--error); }
  }

  :focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
  }

  button {
    grid-column: 1 / -1;
    justify-self: start;
    border: 1px solid #60a5fa;
    border-radius: 8px;
    padding: 10px 16px;
    background: #1d4ed8;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;

    &:hover { background: #2563eb; }
  }

  &__list {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;

    li {
      padding: 14px;
      border-radius: 8px;
      background: var(--surface);
      overflow-wrap: anywhere;
    }
  }

  h3, &__meta { margin: 0 0 4px; }

  &__meta { color: var(--muted); }

  &__text {
    margin: 8px 0 0;
    white-space: pre-wrap;
  }
}
</style>
