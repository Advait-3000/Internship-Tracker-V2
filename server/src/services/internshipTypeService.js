import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { internshipTypes } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { InternshipTypeValidator } from "../validations/internshipTypeValidation.js";

class InternshipTypeService {
  async getInternshipTypes(filters = {}, user) {
    const { page, limit } = InternshipTypeValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(internshipTypes)
      .orderBy(desc(internshipTypes.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getInternshipTypeById(id, user) {
    const validId = InternshipTypeValidator.validateId(id);
    const rows = await db
      .select()
      .from(internshipTypes)
      .where(eq(internshipTypes.id, validId));
    return requireRecord(rows, "Internship type not found");
  }

  async createInternshipType(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData =
      InternshipTypeValidator.validateCreateInternshipType(data);

    const [createdInternshipType] = await db
      .insert(internshipTypes)
      .values(validData)
      .returning();
    return createdInternshipType;
  }

  async updateInternshipType(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipTypeValidator.validateId(id);
    const validData =
      InternshipTypeValidator.validateUpdateInternshipType(data);
    const rows = await db
      .update(internshipTypes)
      .set(validData)
      .where(eq(internshipTypes.id, validId))
      .returning();
    return requireRecord(rows, "Internship type not found");
  }

  async deleteInternshipType(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipTypeValidator.validateId(id);
    const rows = await db
      .delete(internshipTypes)
      .where(eq(internshipTypes.id, validId))
      .returning({ id: internshipTypes.id });
    requireRecord(rows, "Internship type not found");
  }
}

export default new InternshipTypeService();
