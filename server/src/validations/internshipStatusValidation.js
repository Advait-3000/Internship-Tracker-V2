import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  statusName: z.string().trim().min(1).max(255),
});

const updateSchema = createSchema
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class InternshipStatusValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateInternshipStatus(data) {
    return createSchema.parse(data);
  }

  static validateUpdateInternshipStatus(data) {
    return updateSchema.parse(data);
  }
}
