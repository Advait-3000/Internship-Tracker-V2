import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { projectStatuses } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { ProjectStatusValidator } from "../validations/projectStatusValidation.js";

class ProjectStatusService {
  async getProjectStatuses(filters = {}, user) {
    const { page, limit } = ProjectStatusValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(projectStatuses)
      .orderBy(desc(projectStatuses.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getProjectStatusById(id, user) {
    const validId = ProjectStatusValidator.validateId(id);
    const rows = await db
      .select()
      .from(projectStatuses)
      .where(eq(projectStatuses.id, validId));
    return requireRecord(rows, "Project status not found");
  }

  async createProjectStatus(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = ProjectStatusValidator.validateCreateProjectStatus(data);

    const [createdProjectStatus] = await db
      .insert(projectStatuses)
      .values(validData)
      .returning();
    return createdProjectStatus;
  }

  async updateProjectStatus(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = ProjectStatusValidator.validateId(id);
    const validData = ProjectStatusValidator.validateUpdateProjectStatus(data);
    const rows = await db
      .update(projectStatuses)
      .set(validData)
      .where(eq(projectStatuses.id, validId))
      .returning();
    return requireRecord(rows, "Project status not found");
  }

  async deleteProjectStatus(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = ProjectStatusValidator.validateId(id);
    const rows = await db
      .delete(projectStatuses)
      .where(eq(projectStatuses.id, validId))
      .returning({ id: projectStatuses.id });
    requireRecord(rows, "Project status not found");
  }
}

export default new ProjectStatusService();
