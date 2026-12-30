import { db } from "../config/db.js";
import { and, eq, desc, getTableColumns } from "drizzle-orm";
import { companyMentors } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  isAdministrator,
  requireAccountRole,
} from "../utils/accessControl.js";
import { CompanyMentorValidator } from "../validations/companyMentorValidation.js";

class CompanyMentorService {
  selectCompanyMentors(user) {
    return db
      .select(
        isAdministrator(user)
          ? getTableColumns(companyMentors)
          : {
              id: companyMentors.id,
              companyId: companyMentors.companyId,
              mentorName: companyMentors.mentorName,
              designation: companyMentors.designation,
            },
      )
      .from(companyMentors);
  }

  async getCompanyMentors(filters = {}, user) {
    const { page, limit, ...criteria } =
      CompanyMentorValidator.validateFilters(filters);
    const conditions = [];
    if (criteria.companyId)
      conditions.push(eq(companyMentors.companyId, criteria.companyId));

    const records = await this.selectCompanyMentors(user)
      .where(and(...conditions))
      .orderBy(desc(companyMentors.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getCompanyMentorById(id, user) {
    const validId = CompanyMentorValidator.validateId(id);
    const rows = await this.selectCompanyMentors(user).where(
      eq(companyMentors.id, validId),
    );
    return requireRecord(rows, "Company mentor not found");
  }

  async validateCompanyMentor(tx, record, user) {
    if (record.userId)
      await requireAccountRole(tx, record.userId, "mentors", user);
  }

  async createCompanyMentor(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = CompanyMentorValidator.validateCreateCompanyMentor(data);

    return db.transaction(async (tx) => {
      await this.validateCompanyMentor(tx, validData, user);
      const [createdCompanyMentor] = await tx
        .insert(companyMentors)
        .values(validData)
        .returning();
      return createdCompanyMentor;
    });
  }

  async updateCompanyMentor(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = CompanyMentorValidator.validateId(id);
    const validData = CompanyMentorValidator.validateUpdateCompanyMentor(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(companyMentors)
          .where(eq(companyMentors.id, validId))
          .for("update"),
      );
      await this.validateCompanyMentor(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(companyMentors)
        .set(validData)
        .where(eq(companyMentors.id, validId))
        .returning();
      return requireRecord(rows, "Company mentor not found");
    });
  }

  async deleteCompanyMentor(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = CompanyMentorValidator.validateId(id);
    const rows = await db
      .delete(companyMentors)
      .where(eq(companyMentors.id, validId))
      .returning({ id: companyMentors.id });
    requireRecord(rows, "Company mentor not found");
  }
}

export default new CompanyMentorService();
