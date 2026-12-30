import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { projects } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { validateInternshipDate } from "../validations/commonValidation.js";
import { ProjectValidator } from "../validations/projectValidation.js";

class ProjectService {
  async getProjects(filters = {}, user) {
    const { page, limit, ...criteria } =
      ProjectValidator.validateFilters(filters);
    const conditions = [
      inArray(projects.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(projects.internshipId, criteria.internshipId));

    const records = await db
      .select()
      .from(projects)
      .where(and(...conditions))
      .orderBy(desc(projects.createdAt), desc(projects.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getProjectById(id, user) {
    const validId = ProjectValidator.validateId(id);
    const rows = await db
      .select()
      .from(projects)
      .where(
        and(
          eq(projects.id, validId),
          inArray(projects.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Project not found");
  }

  async validateProject(tx, record, user) {
    const internship = await requireInternship(tx, record.internshipId, user);
    validateInternshipDate(internship, record.expectedCompletionDate);
  }

  async createProject(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData = ProjectValidator.validateCreateProject(data);

    return db.transaction(async (tx) => {
      await this.validateProject(tx, validData, user);
      const [createdProject] = await tx
        .insert(projects)
        .values({ ...validData, createdAt: new Date() })
        .returning();
      return createdProject;
    });
  }

  async updateProject(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = ProjectValidator.validateId(id);
    const validData = ProjectValidator.validateUpdateProject(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(projects)
          .where(
            and(
              eq(projects.id, validId),
              inArray(projects.internshipId, accessibleInternshipIds(user)),
            ),
          )
          .for("update"),
      );
      await this.validateProject(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(projects)
        .set(validData)
        .where(
          and(
            eq(projects.id, validId),
            inArray(projects.internshipId, accessibleInternshipIds(user)),
          ),
        )
        .returning();
      return requireRecord(rows, "Project not found");
    });
  }

  async deleteProject(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = ProjectValidator.validateId(id);
    const rows = await db
      .delete(projects)
      .where(
        and(
          eq(projects.id, validId),
          inArray(projects.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: projects.id });
    requireRecord(rows, "Project not found");
  }
}

export default new ProjectService();
