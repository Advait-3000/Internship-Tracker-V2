import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  workDate: z.iso.date(),
  hoursWorked: z.number().min(0).max(24),
  taskPerformed: z.string().trim().min(1).max(5000),
  status: z.string().trim().min(1).max(255).optional(),
  remarks: z.string().trim().min(1).max(5000).optional(),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class DailyWorkLogValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateDailyWorkLog(data) {
    return createSchema.parse(data);
  }

  static validateUpdateDailyWorkLog(data) {
    return updateSchema.parse(data);
  }
}
