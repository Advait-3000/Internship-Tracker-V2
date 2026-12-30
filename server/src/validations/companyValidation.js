import { z } from "zod";
import { pagination, hasChanges, webAddress } from "./commonValidation.js";
import { phone } from "./auth.validation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  userId: z.uuid().optional(),
  companyName: z.string().trim().min(1).max(255),
  address: z.string().trim().min(1).max(5000).optional(),
  website: webAddress.optional(),
  hrName: z.string().trim().min(1).max(255).optional(),
  hrContactNumber: phone.optional(),
  hrEmail: z.string().trim().toLowerCase().max(255).pipe(z.email()).optional(),
});

const updateSchema = createSchema
  .omit({ userId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class CompanyValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateCompany(data) {
    return createSchema.parse(data);
  }

  static validateUpdateCompany(data) {
    return updateSchema.parse(data);
  }
}
