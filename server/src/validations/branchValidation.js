import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  departmentId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  branchName: z.string().trim().min(1).max(255),
  departmentId: z.uuid(),
  description: z.string().trim().min(1).max(5000).optional(),
});

const updateSchema = createSchema
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class BranchValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateBranch(data) {
    return createSchema.parse(data);
  }

  static validateUpdateBranch(data) {
    return updateSchema.parse(data);
  }
}
