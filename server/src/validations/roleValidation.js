import { z } from "zod";
import { pagination } from "./commonValidation.js";

const filters = z.strictObject({ ...pagination });

export class RoleValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }
}
