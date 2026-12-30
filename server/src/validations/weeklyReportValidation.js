import { z } from "zod";
import { pagination, hasChanges } from "./commonValidation.js";
import { ApiError } from "../utils/ApiError.js";

const filters = z.strictObject({
  ...pagination,
  internshipId: z.uuid().optional(),
  projectId: z.uuid().optional(),
  projectStatusId: z.uuid().optional(),
});

const createSchema = z.strictObject({
  internshipId: z.uuid(),
  projectId: z.uuid().optional(),
  weekNumber: z.int().min(1).max(520),
  reportingFrom: z.iso.date(),
  reportingTo: z.iso.date(),
  totalHoursWorked: z.number().min(0).max(168).optional(),
  workingDays: z.int().min(0).max(7).optional(),
  attendancePercentage: z.number().min(0).max(100).optional(),
  leaveTaken: z.int().min(0).max(7).optional(),
  leaveReason: z.string().trim().min(1).max(5000).optional(),
  keyTasksCompleted: z.string().trim().min(1).max(5000).optional(),
  technologiesUsed: z
    .array(z.string().trim().min(1).max(80))
    .max(50)
    .optional(),
  deliverablesSubmitted: z.string().trim().min(1).max(5000).optional(),
  skillsLearned: z.string().trim().min(1).max(5000).optional(),
  ongoingTasks: z.string().trim().min(1).max(5000).optional(),
  targetGoals: z.string().trim().min(1).max(5000).optional(),
  projectStatusId: z.uuid().optional(),
});

const updateSchema = createSchema
  .omit({ internshipId: true })
  .partial()
  .refine(hasChanges, "Supply at least one field");

export class WeeklyReportValidator {
  static validateId(value) {
    return z.uuid().parse(value);
  }

  static validateFilters(query) {
    return filters.parse(query);
  }

  static validateCreateWeeklyReport(data) {
    return createSchema.parse(data);
  }

  static validateUpdateWeeklyReport(data) {
    return updateSchema.parse(data);
  }

  static validatePeriod(report) {
    const days =
      (Date.parse(report.reportingTo) - Date.parse(report.reportingFrom)) /
        86400000 +
      1;
    if (!Number.isFinite(days) || days < 1 || days > 7)
      throw new ApiError(422, "Reporting period must be one to seven days");
    if ((report.workingDays ?? 0) + (report.leaveTaken ?? 0) > days)
      throw new ApiError(422, "Invalid weekly day count");
    if (report.totalHoursWorked > days * 24)
      throw new ApiError(422, "Hours exceed reporting period");
  }

  static validateSummary(data) {
    return z.strictObject({ internshipId: z.uuid() }).parse(data);
  }
}
