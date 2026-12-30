import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  departmentName: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1).max(5000).optional(),
});

const updateSchema = createSchema
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class DepartmentValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateDepartment(data) {
    return createSchema.parse(data);
  }

  static validateUpdateDepartment(data) {
    return updateSchema.parse(data);
  }
}
