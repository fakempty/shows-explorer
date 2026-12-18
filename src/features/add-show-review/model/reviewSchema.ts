import { z } from "zod";

const ratingMessage = "Enter a whole number from 1 to 10.";

export const reviewSchema = z.object({
  author: z.string().trim().min(1, "Enter your name."),
  rating: z.string().pipe(z.coerce.number({ invalid_type_error: ratingMessage })
    .int(ratingMessage).min(1, ratingMessage).max(10, ratingMessage)),
  text: z.string().trim().min(1, "Write your review."),
});
