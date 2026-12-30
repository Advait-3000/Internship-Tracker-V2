import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";
import { phone } from "./auth.validation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  userId: z.uuid(),
  designation: z.string().trim().min(1).max(255).optional(),
  officeEmail: z
    .string()
    .trim()
    .toLowerCase()
    .max(255)
    .pipe(z.email())
    .optional(),
  phone: phone.optional(),
});

const updateSchema = createSchema
  .omit({ userId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class FacultyMentorValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateFacultyMentor(data) {
    return createSchema.parse(data);
  }

  static validateUpdateFacultyMentor(data) {
    return updateSchema.parse(data);
  }
}
