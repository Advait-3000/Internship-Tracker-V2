import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
  challengeTypeId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  challengeTypeId: z.uuid().optional(),
  description: z.string().trim().min(1).max(5000),
  supportRequired: z.string().trim().min(1).max(5000).optional(),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class StudentChallengeValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateStudentChallenge(data) {
    return createSchema.parse(data);
  }

  static validateUpdateStudentChallenge(data) {
    return updateSchema.parse(data);
  }
}
