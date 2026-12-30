import { db } from "../config/db.js";
import { and, eq, inArray, desc, sql, count } from "drizzle-orm";
import { internships, projects, weeklyReports } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  internshipAccess,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { validateInternshipDate } from "../validations/commonValidation.js";
import { WeeklyReportValidator } from "../validations/weeklyReportValidation.js";

class WeeklyReportService {
  async getWeeklyReports(filters = {}, user) {
    const { page, limit, ...criteria } =
      WeeklyReportValidator.validateFilters(filters);
    const conditions = [
      inArray(weeklyReports.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(weeklyReports.internshipId, criteria.internshipId));
    if (criteria.projectId)
      conditions.push(eq(weeklyReports.projectId, criteria.projectId));
    if (criteria.projectStatusId)
      conditions.push(
        eq(weeklyReports.projectStatusId, criteria.projectStatusId),
      );

    const records = await db
      .select()
      .from(weeklyReports)
      .where(and(...conditions))
      .orderBy(desc(weeklyReports.submittedAt), desc(weeklyReports.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getWeeklyReportById(id, user) {
    const validId = WeeklyReportValidator.validateId(id);
    const rows = await db
      .select()
      .from(weeklyReports)
      .where(
        and(
          eq(weeklyReports.id, validId),
          inArray(weeklyReports.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Weekly report not found");
  }

  async validateWeeklyReport(tx, record, user) {
    const internship = await requireInternship(tx, record.internshipId, user);
    validateInternshipDate(internship, record.reportingFrom);
    validateInternshipDate(internship, record.reportingTo);
    WeeklyReportValidator.validatePeriod(record);
    if (record.projectId) {
      const match = await tx
        .select({ id: projects.id })
        .from(projects)
        .where(
          and(
            eq(projects.id, record.projectId),
            eq(projects.internshipId, record.internshipId),
          ),
        );
      requireRecord(match, "Project not found for this internship");
    }
  }

  async createWeeklyReport(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData = WeeklyReportValidator.validateCreateWeeklyReport(data);

    return db.transaction(async (tx) => {
      await this.validateWeeklyReport(tx, validData, user);
      const [createdWeeklyReport] = await tx
        .insert(weeklyReports)
        .values({ ...validData, submittedAt: new Date() })
        .returning();
      return createdWeeklyReport;
    });
  }

  async updateWeeklyReport(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = WeeklyReportValidator.validateId(id);
    const validData = WeeklyReportValidator.validateUpdateWeeklyReport(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(weeklyReports)
          .where(
            and(
              eq(weeklyReports.id, validId),
              inArray(
                weeklyReports.internshipId,
                accessibleInternshipIds(user),
              ),
            ),
          )
          .for("update"),
      );
      await this.validateWeeklyReport(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(weeklyReports)
        .set(validData)
        .where(
          and(
            eq(weeklyReports.id, validId),
            inArray(weeklyReports.internshipId, accessibleInternshipIds(user)),
          ),
        )
        .returning();
      return requireRecord(rows, "Weekly report not found");
    });
  }

  async deleteWeeklyReport(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = WeeklyReportValidator.validateId(id);
    const rows = await db
      .delete(weeklyReports)
      .where(
        and(
          eq(weeklyReports.id, validId),
          inArray(weeklyReports.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: weeklyReports.id });
    requireRecord(rows, "Weekly report not found");
  }

  async generateSummary(data, user) {
    const { internshipId } = WeeklyReportValidator.validateSummary(data);
    const rows = await db
      .select({
        internshipId: internships.id,
        reports: count(weeklyReports.id),
        hours: sql`coalesce(sum(${weeklyReports.totalHoursWorked}),0)`.mapWith(
          Number,
        ),
      })
      .from(internships)
      .leftJoin(weeklyReports, eq(weeklyReports.internshipId, internships.id))
      .where(and(eq(internships.id, internshipId), internshipAccess(user)))
      .groupBy(internships.id);
    return requireRecord(rows);
  }
}

export default new WeeklyReportService();
