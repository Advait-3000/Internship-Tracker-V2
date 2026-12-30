import { db } from "../config/db.js";
import { and, eq, desc } from "drizzle-orm";
import { branches } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { BranchValidator } from "../validations/branchValidation.js";

class BranchService {
  async getBranches(filters = {}, user) {
    const { page, limit, ...criteria } =
      BranchValidator.validateFilters(filters);
    const conditions = [];
    if (criteria.departmentId)
      conditions.push(eq(branches.departmentId, criteria.departmentId));

    const records = await db
      .select()
      .from(branches)
      .where(and(...conditions))
      .orderBy(desc(branches.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getBranchById(id, user) {
    const validId = BranchValidator.validateId(id);
    const rows = await db
      .select()
      .from(branches)
      .where(eq(branches.id, validId));
    return requireRecord(rows, "Branch not found");
  }

  async createBranch(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = BranchValidator.validateCreateBranch(data);

    const [createdBranch] = await db
      .insert(branches)
      .values(validData)
      .returning();
    return createdBranch;
  }

  async updateBranch(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = BranchValidator.validateId(id);
    const validData = BranchValidator.validateUpdateBranch(data);
    const rows = await db
      .update(branches)
      .set(validData)
      .where(eq(branches.id, validId))
      .returning();
    return requireRecord(rows, "Branch not found");
  }

  async deleteBranch(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = BranchValidator.validateId(id);
    const rows = await db
      .delete(branches)
      .where(eq(branches.id, validId))
      .returning({ id: branches.id });
    requireRecord(rows, "Branch not found");
  }
}

export default new BranchService();
