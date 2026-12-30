import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { departments } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { DepartmentValidator } from "../validations/departmentValidation.js";

class DepartmentService {
  async getDepartments(filters = {}, user) {
    const { page, limit } = DepartmentValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(departments)
      .orderBy(desc(departments.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getDepartmentById(id, user) {
    const validId = DepartmentValidator.validateId(id);
    const rows = await db
      .select()
      .from(departments)
      .where(eq(departments.id, validId));
    return requireRecord(rows, "Department not found");
  }

  async createDepartment(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = DepartmentValidator.validateCreateDepartment(data);

    const [createdDepartment] = await db
      .insert(departments)
      .values(validData)
      .returning();
    return createdDepartment;
  }

  async updateDepartment(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DepartmentValidator.validateId(id);
    const validData = DepartmentValidator.validateUpdateDepartment(data);
    const rows = await db
      .update(departments)
      .set(validData)
      .where(eq(departments.id, validId))
      .returning();
    return requireRecord(rows, "Department not found");
  }

  async deleteDepartment(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DepartmentValidator.validateId(id);
    const rows = await db
      .delete(departments)
      .where(eq(departments.id, validId))
      .returning({ id: departments.id });
    requireRecord(rows, "Department not found");
  }
}

export default new DepartmentService();
