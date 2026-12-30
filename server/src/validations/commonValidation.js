import { z } from "zod";
import { ApiError } from "../utils/ApiError.js";

export const pagination = {
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
};

export const webAddress = z
  .string()
  .trim()
  .max(255)
  .pipe(z.url({ protocol: /^https?$/ }));
export const hasChanges = (data) => Object.keys(data).length > 0;

export function validateInternshipDate(internship, date) {
  if (!date) return;
  if (
    (internship.startDate && date < internship.startDate) ||
    (internship.endDate && date > internship.endDate)
  )
    throw new ApiError(422, "Date outside internship period");
}
