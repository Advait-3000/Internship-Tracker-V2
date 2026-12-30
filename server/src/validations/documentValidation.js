import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
  documentTypeId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  documentTypeId: z.uuid(),
  title: z.string().trim().min(1).max(255),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class DocumentValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateDocument(data) {
    return createSchema.parse(data);
  }

  static validateUpdateDocument(data) {
    return updateSchema.parse(data);
  }
}
