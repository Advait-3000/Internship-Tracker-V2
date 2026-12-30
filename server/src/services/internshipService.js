import { db } from "../config/db.js";
import { and, eq, desc } from "drizzle-orm";
import { companyMentors, internships } from "../drizzle/index.js";
import { ApiError } from "../utils/ApiError.js";
import {
  requireRole,
  requireRecord,
  internshipAccess,
  requireAccountRole,
} from "../utils/accessControl.js";
import { InternshipValidator } from "../validations/internshipValidation.js";

class InternshipService {
  async getInternships(filters = {}, user) {
    const { page, limit, ...criteria } =
      InternshipValidator.validateFilters(filters);
    const conditions = [internshipAccess(user)];
    if (criteria.studentId)
      conditions.push(eq(internships.studentId, criteria.studentId));
    if (criteria.companyId)
      conditions.push(eq(internships.companyId, criteria.companyId));
    if (criteria.companyMentorId)
      conditions.push(
        eq(internships.companyMentorId, criteria.companyMentorId),
      );
    if (criteria.facultyMentorId)
      conditions.push(
        eq(internships.facultyMentorId, criteria.facultyMentorId),
      );
    if (criteria.internshipModeId)
      conditions.push(
        eq(internships.internshipModeId, criteria.internshipModeId),
      );
    if (criteria.internshipTypeId)
      conditions.push(
        eq(internships.internshipTypeId, criteria.internshipTypeId),
      );
    if (criteria.internshipStatusId)
      conditions.push(
        eq(internships.internshipStatusId, criteria.internshipStatusId),
      );

    const records = await db
      .select()
      .from(internships)
      .where(and(...conditions))
      .orderBy(desc(internships.createdAt), desc(internships.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getInternshipById(id, user) {
    const validId = InternshipValidator.validateId(id);
    const rows = await db
      .select()
      .from(internships)
      .where(and(eq(internships.id, validId), internshipAccess(user)));
    return requireRecord(rows, "Internship not found");
  }

  async validateInternship(tx, record, user) {
    await requireAccountRole(tx, record.studentId, "student", user);
    if (record.startDate > record.endDate)
      throw new ApiError(422, "Start date must precede end date");
    if (record.companyMentorId) {
      const mentors = await tx
        .select({ id: companyMentors.id })
        .from(companyMentors)
        .where(
          and(
            eq(companyMentors.id, record.companyMentorId),
            eq(companyMentors.companyId, record.companyId),
          ),
        );
      requireRecord(mentors, "Mentor not assigned to this company");
    }
  }

  async createInternship(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = InternshipValidator.validateCreateInternship(data);

    return db.transaction(async (tx) => {
      await this.validateInternship(tx, validData, user);
      const [createdInternship] = await tx
        .insert(internships)
        .values({ ...validData, updatedAt: new Date(), createdAt: new Date() })
        .returning();
      return createdInternship;
    });
  }

  async updateInternship(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipValidator.validateId(id);
    const validData = InternshipValidator.validateUpdateInternship(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(internships)
          .where(and(eq(internships.id, validId), internshipAccess(user)))
          .for("update"),
      );
      await this.validateInternship(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(internships)
        .set({ ...validData, updatedAt: new Date() })
        .where(and(eq(internships.id, validId), internshipAccess(user)))
        .returning();
      return requireRecord(rows, "Internship not found");
    });
  }

  async deleteInternship(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = InternshipValidator.validateId(id);
    const rows = await db
      .delete(internships)
      .where(and(eq(internships.id, validId), internshipAccess(user)))
      .returning({ id: internships.id });
    requireRecord(rows, "Internship not found");
  }
}

export default new InternshipService();
