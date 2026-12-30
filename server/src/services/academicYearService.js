import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { academicYears } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { AcademicYearValidator } from "../validations/academicYearValidation.js";

class AcademicYearService {
  async getAcademicYears(filters = {}, user) {
    const { page, limit } = AcademicYearValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(academicYears)
      .orderBy(desc(academicYears.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getAcademicYearById(id, user) {
    const validId = AcademicYearValidator.validateId(id);
    const rows = await db
      .select()
      .from(academicYears)
      .where(eq(academicYears.id, validId));
    return requireRecord(rows, "Academic year not found");
  }

  async createAcademicYear(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = AcademicYearValidator.validateCreateAcademicYear(data);

    const [createdAcademicYear] = await db
      .insert(academicYears)
      .values(validData)
      .returning();
    return createdAcademicYear;
  }

  async updateAcademicYear(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = AcademicYearValidator.validateId(id);
    const validData = AcademicYearValidator.validateUpdateAcademicYear(data);
    const rows = await db
      .update(academicYears)
      .set(validData)
      .where(eq(academicYears.id, validId))
      .returning();
    return requireRecord(rows, "Academic year not found");
  }

  async deleteAcademicYear(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = AcademicYearValidator.validateId(id);
    const rows = await db
      .delete(academicYears)
      .where(eq(academicYears.id, validId))
      .returning({ id: academicYears.id });
    requireRecord(rows, "Academic year not found");
  }
}

export default new AcademicYearService();
