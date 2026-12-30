import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  studentId: z.uuid().optional(),
  companyId: z.uuid().optional(),
  companyMentorId: z.uuid().optional(),
  facultyMentorId: z.uuid().optional(),
  internshipModeId: z.uuid().optional(),
  internshipTypeId: z.uuid().optional(),
  internshipStatusId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  studentId: z.uuid(),
  companyId: z.uuid(),
  companyMentorId: z.uuid().optional(),
  facultyMentorId: z.uuid().optional(),
  internshipModeId: z.uuid().optional(),
  internshipTypeId: z.uuid().optional(),
  internshipStatusId: z.uuid().optional(),
  internshipDomain: z.string().trim().min(1).max(255).optional(),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  duration: z.string().trim().min(1).max(255).optional(),
  stipend: z.number().min(0).max(1e9).optional(),
});

const updateSchema = createSchema
  .omit({ studentId: true, companyId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class InternshipValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateInternship(data) {
    return createSchema.parse(data);
  }

  static validateUpdateInternship(data) {
    return updateSchema.parse(data);
  }
}
