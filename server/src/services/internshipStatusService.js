import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { internshipStatuses } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { InternshipStatusValidator } from "../validations/internshipStatusValidation.js";

class InternshipStatusService {
  async getInternshipStatuses(filters = {}, user) {
    const { page, limit } = InternshipStatusValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(internshipStatuses)
      .orderBy(desc(internshipStatuses.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getInternshipStatusById(id, user) {
    const validId = InternshipStatusValidator.validateId(id);
    const rows = await db
      .select()
      .from(internshipStatuses)
      .where(eq(internshipStatuses.id, validId));
    return requireRecord(rows, "Internship status not found");
  }

  async createInternshipStatus(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData =
      InternshipStatusValidator.validateCreateInternshipStatus(data);

    const [createdInternshipStatus] = await db
      .insert(internshipStatuses)
      .values(validData)
      .returning();
    return createdInternshipStatus;
  }

  async updateInternshipStatus(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipStatusValidator.validateId(id);
    const validData =
      InternshipStatusValidator.validateUpdateInternshipStatus(data);
    const rows = await db
      .update(internshipStatuses)
      .set(validData)
      .where(eq(internshipStatuses.id, validId))
      .returning();
    return requireRecord(rows, "Internship status not found");
  }

  async deleteInternshipStatus(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipStatusValidator.validateId(id);
    const rows = await db
      .delete(internshipStatuses)
      .where(eq(internshipStatuses.id, validId))
      .returning({ id: internshipStatuses.id });
    requireRecord(rows, "Internship status not found");
  }
}

export default new InternshipStatusService();
