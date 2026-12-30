import { z } from "zod";
import { pagination, hasChanges, webAddress } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  newSkills: z.string().trim().min(1).max(5000),
  softwareTools: z.string().trim().min(1).max(5000).optional(),
  certifications: z.string().trim().min(1).max(5000).optional(),
  workshops: z.string().trim().min(1).max(5000).optional(),
  githubRepository: webAddress.optional(),
  documentationLink: webAddress.optional(),
  demoLink: webAddress.optional(),
  presentationLink: webAddress.optional(),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class LearningOutcomeValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateLearningOutcome(data) {
    return createSchema.parse(data);
  }

  static validateUpdateLearningOutcome(data) {
    return updateSchema.parse(data);
  }
}
