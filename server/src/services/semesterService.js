import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { semesters } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { SemesterValidator } from "../validations/semesterValidation.js";

class SemesterService {
  async getSemesters(filters = {}, user) {
    const { page, limit } = SemesterValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(semesters)
      .orderBy(desc(semesters.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getSemesterById(id, user) {
    const validId = SemesterValidator.validateId(id);
    const rows = await db
      .select()
      .from(semesters)
      .where(eq(semesters.id, validId));
    return requireRecord(rows, "Semester not found");
  }

  async createSemester(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = SemesterValidator.validateCreateSemester(data);

    const [createdSemester] = await db
      .insert(semesters)
      .values(validData)
      .returning();
    return createdSemester;
  }

  async updateSemester(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = SemesterValidator.validateId(id);
    const validData = SemesterValidator.validateUpdateSemester(data);
    const rows = await db
      .update(semesters)
      .set(validData)
      .where(eq(semesters.id, validId))
      .returning();
    return requireRecord(rows, "Semester not found");
  }

  async deleteSemester(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = SemesterValidator.validateId(id);
    const rows = await db
      .delete(semesters)
      .where(eq(semesters.id, validId))
      .returning({ id: semesters.id });
    requireRecord(rows, "Semester not found");
  }
}

export default new SemesterService();
