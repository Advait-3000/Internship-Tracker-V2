import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  overallExperience: z.int().min(1).max(5),
  keyLearnings: z.string().trim().min(1).max(5000).optional(),
  suggestions: z.string().trim().min(1).max(5000).optional(),
  studentDeclaration: z.literal(true),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class FinalFeedbackValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateFinalFeedback(data) {
    return createSchema.parse(data);
  }

  static validateUpdateFinalFeedback(data) {
    return updateSchema.parse(data);
  }
}
