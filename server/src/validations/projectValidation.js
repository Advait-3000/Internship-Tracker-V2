import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  projectTitle: z.string().trim().min(1).max(255),
  projectDescription: z.string().trim().min(1).max(5000).optional(),
  moduleAssigned: z.string().trim().min(1).max(255).optional(),
  expectedCompletionDate: z.iso.date().optional(),
  currentProgress: z.number().min(0).max(100).optional(),
  completionPercentage: z.number().min(0).max(100).optional(),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class ProjectValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateProject(data) {
    return createSchema.parse(data);
  }

  static validateUpdateProject(data) {
    return updateSchema.parse(data);
  }
}
