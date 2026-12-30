import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { divisions } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { DivisionValidator } from "../validations/divisionValidation.js";

class DivisionService {
  async getDivisions(filters = {}, user) {
    const { page, limit } = DivisionValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(divisions)
      .orderBy(desc(divisions.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getDivisionById(id, user) {
    const validId = DivisionValidator.validateId(id);
    const rows = await db
      .select()
      .from(divisions)
      .where(eq(divisions.id, validId));
    return requireRecord(rows, "Division not found");
  }

  async createDivision(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = DivisionValidator.validateCreateDivision(data);

    const [createdDivision] = await db
      .insert(divisions)
      .values(validData)
      .returning();
    return createdDivision;
  }

  async updateDivision(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DivisionValidator.validateId(id);
    const validData = DivisionValidator.validateUpdateDivision(data);
    const rows = await db
      .update(divisions)
      .set(validData)
      .where(eq(divisions.id, validId))
      .returning();
    return requireRecord(rows, "Division not found");
  }

  async deleteDivision(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DivisionValidator.validateId(id);
    const rows = await db
      .delete(divisions)
      .where(eq(divisions.id, validId))
      .returning({ id: divisions.id });
    requireRecord(rows, "Division not found");
  }
}

export default new DivisionService();
