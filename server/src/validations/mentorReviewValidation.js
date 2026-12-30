import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  weeklyReportId: z.uuid().optional(),
  companyMentorId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  weeklyReportId: z.uuid(),
  mentorFeedback: z.string().trim().min(1).max(5000),
  mentorSuggestions: z.string().trim().min(1).max(5000).optional(),
  mentorRating: z.int().min(1).max(5),
});

const updateSchema = createSchema
  .omit({ weeklyReportId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class MentorReviewValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateMentorReview(data) {
    return createSchema.parse(data);
  }

  static validateUpdateMentorReview(data) {
    return updateSchema.parse(data);
  }
}
