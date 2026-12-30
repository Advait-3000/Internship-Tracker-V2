import { z } from "zod";
import { pagination } from "./commonValidation.js";

const filters = z.strictObject({ ...pagination });

const createSchema = z.strictObject({
  userId: z.uuid(),
  title: z.string().trim().min(1).max(255),
  message: z.string().trim().min(1).max(5000),
});

export class NotificationValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateNotification(data) {
    return createSchema.parse(data);
  }
}
