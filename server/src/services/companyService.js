import { db } from "../config/db.js";
import { and, eq, desc, getTableColumns } from "drizzle-orm";
import { companies } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  isAdministrator,
  requireAccountRole,
} from "../utils/accessControl.js";
import { CompanyValidator } from "../validations/companyValidation.js";

class CompanyService {
  selectCompanies(user) {
    return db
      .select(
        isAdministrator(user)
          ? getTableColumns(companies)
          : {
              id: companies.id,
              companyName: companies.companyName,
              website: companies.website,
              address: companies.address,
            },
      )
      .from(companies);
  }

  async getCompanies(filters = {}, user) {
    const { page, limit } = CompanyValidator.validateFilters(filters);

    const records = await this.selectCompanies(user)
      .orderBy(desc(companies.createdAt), desc(companies.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getCompanyById(id, user) {
    const validId = CompanyValidator.validateId(id);
    const rows = await this.selectCompanies(user).where(
      eq(companies.id, validId),
    );
    return requireRecord(rows, "Company not found");
  }

  async validateCompany(tx, record, user) {
    if (record.userId)
      await requireAccountRole(tx, record.userId, "company", user);
  }

  async createCompany(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = CompanyValidator.validateCreateCompany(data);

    return db.transaction(async (tx) => {
      await this.validateCompany(tx, validData, user);
      const [createdCompany] = await tx
        .insert(companies)
        .values({ ...validData, createdAt: new Date() })
        .returning();
      return createdCompany;
    });
  }

  async updateCompany(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = CompanyValidator.validateId(id);
    const validData = CompanyValidator.validateUpdateCompany(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(companies)
          .where(eq(companies.id, validId))
          .for("update"),
      );
      await this.validateCompany(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(companies)
        .set(validData)
        .where(eq(companies.id, validId))
        .returning();
      return requireRecord(rows, "Company not found");
    });
  }

  async deleteCompany(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = CompanyValidator.validateId(id);
    const rows = await db
      .delete(companies)
      .where(eq(companies.id, validId))
      .returning({ id: companies.id });
    requireRecord(rows, "Company not found");
  }
}

export default new CompanyService();
