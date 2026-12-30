import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { dailyWorkLogs } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { validateInternshipDate } from "../validations/commonValidation.js";
import { DailyWorkLogValidator } from "../validations/dailyWorkLogValidation.js";

class DailyWorkLogService {
  async getDailyWorkLogs(filters = {}, user) {
    const { page, limit, ...criteria } =
      DailyWorkLogValidator.validateFilters(filters);
    const conditions = [
      inArray(dailyWorkLogs.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(dailyWorkLogs.internshipId, criteria.internshipId));

    const records = await db
      .select()
      .from(dailyWorkLogs)
      .where(and(...conditions))
      .orderBy(
        desc(dailyWorkLogs.createdAt),
        desc(dailyWorkLogs.workDate),
        desc(dailyWorkLogs.id),
      )
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getDailyWorkLogById(id, user) {
    const validId = DailyWorkLogValidator.validateId(id);
    const rows = await db
      .select()
      .from(dailyWorkLogs)
      .where(
        and(
          eq(dailyWorkLogs.id, validId),
          inArray(dailyWorkLogs.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Daily work log not found");
  }

  async validateDailyWorkLog(tx, record, user) {
    const internship = await requireInternship(tx, record.internshipId, user);
    validateInternshipDate(internship, record.workDate);
  }

  async createDailyWorkLog(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData = DailyWorkLogValidator.validateCreateDailyWorkLog(data);

    return db.transaction(async (tx) => {
      await this.validateDailyWorkLog(tx, validData, user);
      const [createdDailyWorkLog] = await tx
        .insert(dailyWorkLogs)
        .values({ ...validData, createdAt: new Date() })
        .returning();
      return createdDailyWorkLog;
    });
  }

  async updateDailyWorkLog(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = DailyWorkLogValidator.validateId(id);
    const validData = DailyWorkLogValidator.validateUpdateDailyWorkLog(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(dailyWorkLogs)
          .where(
            and(
              eq(dailyWorkLogs.id, validId),
              inArray(
                dailyWorkLogs.internshipId,
                accessibleInternshipIds(user),
              ),
            ),
          )
          .for("update"),
      );
      await this.validateDailyWorkLog(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(dailyWorkLogs)
        .set(validData)
        .where(
          and(
            eq(dailyWorkLogs.id, validId),
            inArray(dailyWorkLogs.internshipId, accessibleInternshipIds(user)),
          ),
        )
        .returning();
      return requireRecord(rows, "Daily work log not found");
    });
  }

  async deleteDailyWorkLog(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DailyWorkLogValidator.validateId(id);
    const rows = await db
      .delete(dailyWorkLogs)
      .where(
        and(
          eq(dailyWorkLogs.id, validId),
          inArray(dailyWorkLogs.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: dailyWorkLogs.id });
    requireRecord(rows, "Daily work log not found");
  }
}

export default new DailyWorkLogService();
