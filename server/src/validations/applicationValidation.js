import { z } from "zod";
import { pagination, webAddress } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  studentId: z.uuid().optional(),
  companyId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  companyId: z.uuid(),
  position: z.string().trim().min(2).max(150),
  coverLetter: z.string().trim().min(1).max(5000).optional(),
  resumeUrl: webAddress.optional(),
});

export class ApplicationValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateApplication(data) {
    return createSchema.parse(data);
  }

  static validateDecision(data) {
    return z
      .strictObject({ status: z.enum(["accepted", "rejected", "withdrawn"]) })
      .parse(data);
  }
}
