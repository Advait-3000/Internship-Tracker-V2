import { db } from "../config/db.js";
import { and, eq, inArray, desc, getTableColumns } from "drizzle-orm";
import {
  companies,
  notifications,
  applications,
  users,
} from "../drizzle/index.js";
import { ApiError } from "../utils/ApiError.js";
import {
  requireRole,
  requireRecord,
  assignedCompanies,
  departmentStudents,
} from "../utils/accessControl.js";
import { ApplicationValidator } from "../validations/applicationValidation.js";

class ApplicationService {
  applicationAccess(user) {
    switch (user.role) {
      case "superadmin":
        return undefined;
      case "admin":
        return inArray(applications.studentId, departmentStudents(user));
      case "student":
        return eq(applications.studentId, user.id);
      case "company":
        return inArray(applications.companyId, assignedCompanies(user));
      default:
        throw new ApiError(403, "Access denied");
    }
  }

  selectApplications(user) {
    return db
      .select({
        ...getTableColumns(applications),
        studentName: users.fullName,
        companyName: companies.companyName,
      })
      .from(applications)
      .innerJoin(users, eq(users.id, applications.studentId))
      .innerJoin(companies, eq(companies.id, applications.companyId));
  }

  async getApplications(filters = {}, user) {
    const { page, limit, ...criteria } =
      ApplicationValidator.validateFilters(filters);
    const conditions = [this.applicationAccess(user)];
    if (criteria.studentId)
      conditions.push(eq(applications.studentId, criteria.studentId));
    if (criteria.companyId)
      conditions.push(eq(applications.companyId, criteria.companyId));

    const records = await this.selectApplications(user)
      .where(and(...conditions))
      .orderBy(desc(applications.createdAt), desc(applications.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getApplicationById(id, user) {
    const validId = ApplicationValidator.validateId(id);
    const rows = await this.selectApplications(user).where(
      and(eq(applications.id, validId), this.applicationAccess(user)),
    );
    return requireRecord(rows, "Application not found");
  }

  async createApplication(data, user) {
    requireRole(user, "student");
    const validData = ApplicationValidator.validateCreateApplication(data);

    const [createdApplication] = await db
      .insert(applications)
      .values({
        ...validData,
        updatedAt: new Date(),
        createdAt: new Date(),
        studentId: user.id,
      })
      .returning();
    return createdApplication;
  }

  async updateApplicationStatus(id, data, user) {
    const validId = ApplicationValidator.validateId(id);
    const { status } = ApplicationValidator.validateDecision(data);
    if (status === "withdrawn") requireRole(user, "student");
    else requireRole(user, "company", "admin", "superadmin");

    return db.transaction(async (tx) => {
      const rows = await tx
        .update(applications)
        .set({ status, updatedAt: new Date() })
        .where(
          and(
            eq(applications.id, validId),
            this.applicationAccess(user),
            eq(applications.status, "pending"),
          ),
        )
        .returning();
      const application = requireRecord(rows, "Pending application not found");
      await tx.insert(notifications).values({
        userId: application.studentId,
        title: "Application update",
        message: application.position + " — " + status,
        isRead: false,
        createdAt: new Date(),
      });
      return application;
    });
  }
}

export default new ApplicationService();
