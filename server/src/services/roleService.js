import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { roles } from "../drizzle/index.js";
import { requireRecord } from "../utils/accessControl.js";
import { RoleValidator } from "../validations/roleValidation.js";

class RoleService {
  async getRoles(filters = {}, user) {
    const { page, limit } = RoleValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(roles)
      .orderBy(desc(roles.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getRoleById(id, user) {
    const validId = RoleValidator.validateId(id);
    const rows = await db.select().from(roles).where(eq(roles.id, validId));
    return requireRecord(rows, "Role not found");
  }
}

export default new RoleService();
