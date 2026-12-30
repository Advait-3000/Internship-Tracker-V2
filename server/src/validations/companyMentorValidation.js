import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";
import { phone } from "./auth.validation.js";

const filters = z.strictObject({
  ...pagination,
  companyId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  userId: z.uuid().optional(),
  companyId: z.uuid(),
  mentorName: z.string().trim().min(1).max(255),
  designation: z.string().trim().min(1).max(255).optional(),
  contactNumber: phone.optional(),
  email: z.string().trim().toLowerCase().max(255).pipe(z.email()).optional(),
});

const updateSchema = createSchema
  .omit({ userId: true, companyId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class CompanyMentorValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateCompanyMentor(data) {
    return createSchema.parse(data);
  }

  static validateUpdateCompanyMentor(data) {
    return updateSchema.parse(data);
  }
}
