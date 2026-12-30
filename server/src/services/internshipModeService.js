import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { internshipModes } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { InternshipModeValidator } from "../validations/internshipModeValidation.js";

class InternshipModeService {
  async getInternshipModes(filters = {}, user) {
    const { page, limit } = InternshipModeValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(internshipModes)
      .orderBy(desc(internshipModes.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getInternshipModeById(id, user) {
    const validId = InternshipModeValidator.validateId(id);
    const rows = await db
      .select()
      .from(internshipModes)
      .where(eq(internshipModes.id, validId));
    return requireRecord(rows, "Internship mode not found");
  }

  async createInternshipMode(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData =
      InternshipModeValidator.validateCreateInternshipMode(data);

    const [createdInternshipMode] = await db
      .insert(internshipModes)
      .values(validData)
      .returning();
    return createdInternshipMode;
  }

  async updateInternshipMode(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipModeValidator.validateId(id);
    const validData =
      InternshipModeValidator.validateUpdateInternshipMode(data);
    const rows = await db
      .update(internshipModes)
      .set(validData)
      .where(eq(internshipModes.id, validId))
      .returning();
    return requireRecord(rows, "Internship mode not found");
  }

  async deleteInternshipMode(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipModeValidator.validateId(id);
    const rows = await db
      .delete(internshipModes)
      .where(eq(internshipModes.id, validId))
      .returning({ id: internshipModes.id });
    requireRecord(rows, "Internship mode not found");
  }
}

export default new InternshipModeService();
