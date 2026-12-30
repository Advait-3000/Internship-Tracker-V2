import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { studentStatuses } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { StudentStatusValidator } from "../validations/studentStatusValidation.js";

class StudentStatusService {
  async getStudentStatuses(filters = {}, user) {
    const { page, limit } = StudentStatusValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(studentStatuses)
      .orderBy(desc(studentStatuses.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getStudentStatusById(id, user) {
    const validId = StudentStatusValidator.validateId(id);
    const rows = await db
      .select()
      .from(studentStatuses)
      .where(eq(studentStatuses.id, validId));
    return requireRecord(rows, "Student status not found");
  }

  async createStudentStatus(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = StudentStatusValidator.validateCreateStudentStatus(data);

    const [createdStudentStatus] = await db
      .insert(studentStatuses)
      .values(validData)
      .returning();
    return createdStudentStatus;
  }

  async updateStudentStatus(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = StudentStatusValidator.validateId(id);
    const validData = StudentStatusValidator.validateUpdateStudentStatus(data);
    const rows = await db
      .update(studentStatuses)
      .set(validData)
      .where(eq(studentStatuses.id, validId))
      .returning();
    return requireRecord(rows, "Student status not found");
  }

  async deleteStudentStatus(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = StudentStatusValidator.validateId(id);
    const rows = await db
      .delete(studentStatuses)
      .where(eq(studentStatuses.id, validId))
      .returning({ id: studentStatuses.id });
    requireRecord(rows, "Student status not found");
  }
}

export default new StudentStatusService();
