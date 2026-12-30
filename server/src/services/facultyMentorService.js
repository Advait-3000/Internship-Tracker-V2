import { db } from "../config/db.js";
import { and, eq, desc, getTableColumns } from "drizzle-orm";
import { facultyMentors } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  isAdministrator,
  requireAccountRole,
} from "../utils/accessControl.js";
import { FacultyMentorValidator } from "../validations/facultyMentorValidation.js";

class FacultyMentorService {
  selectFacultyMentors(user) {
    return db
      .select(
        isAdministrator(user)
          ? getTableColumns(facultyMentors)
          : {
              id: facultyMentors.id,
              userId: facultyMentors.userId,
              designation: facultyMentors.designation,
            },
      )
      .from(facultyMentors);
  }

  async getFacultyMentors(filters = {}, user) {
    const { page, limit } = FacultyMentorValidator.validateFilters(filters);

    const records = await this.selectFacultyMentors(user)
      .orderBy(desc(facultyMentors.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getFacultyMentorById(id, user) {
    const validId = FacultyMentorValidator.validateId(id);
    const rows = await this.selectFacultyMentors(user).where(
      eq(facultyMentors.id, validId),
    );
    return requireRecord(rows, "Faculty mentor not found");
  }

  async validateFacultyMentor(tx, record, user) {
    if (record.userId)
      await requireAccountRole(tx, record.userId, "faculty", user);
  }

  async createFacultyMentor(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = FacultyMentorValidator.validateCreateFacultyMentor(data);

    return db.transaction(async (tx) => {
      await this.validateFacultyMentor(tx, validData, user);
      const [createdFacultyMentor] = await tx
        .insert(facultyMentors)
        .values(validData)
        .returning();
      return createdFacultyMentor;
    });
  }

  async updateFacultyMentor(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = FacultyMentorValidator.validateId(id);
    const validData = FacultyMentorValidator.validateUpdateFacultyMentor(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(facultyMentors)
          .where(eq(facultyMentors.id, validId))
          .for("update"),
      );
      await this.validateFacultyMentor(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(facultyMentors)
        .set(validData)
        .where(eq(facultyMentors.id, validId))
        .returning();
      return requireRecord(rows, "Faculty mentor not found");
    });
  }

  async deleteFacultyMentor(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = FacultyMentorValidator.validateId(id);
    const rows = await db
      .delete(facultyMentors)
      .where(eq(facultyMentors.id, validId))
      .returning({ id: facultyMentors.id });
    requireRecord(rows, "Faculty mentor not found");
  }
}

export default new FacultyMentorService();
