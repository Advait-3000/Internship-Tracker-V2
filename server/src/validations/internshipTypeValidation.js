import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  typeName: z.string().trim().min(1).max(255),
});

const updateSchema = createSchema
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class InternshipTypeValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateInternshipType(data) {
    return createSchema.parse(data);
  }

  static validateUpdateInternshipType(data) {
    return updateSchema.parse(data);
  }
}
