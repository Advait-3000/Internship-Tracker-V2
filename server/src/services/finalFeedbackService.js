import { db } from "../config/db.js";
import { and, eq, inArray, desc, sql } from "drizzle-orm";
import { finalFeedback } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { FinalFeedbackValidator } from "../validations/finalFeedbackValidation.js";

class FinalFeedbackService {
  async getFinalFeedbacks(filters = {}, user) {
    const { page, limit, ...criteria } =
      FinalFeedbackValidator.validateFilters(filters);
    const conditions = [
      inArray(finalFeedback.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(finalFeedback.internshipId, criteria.internshipId));

    const records = await db
      .select()
      .from(finalFeedback)
      .where(and(...conditions))
      .orderBy(desc(finalFeedback.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getFinalFeedbackById(id, user) {
    const validId = FinalFeedbackValidator.validateId(id);
    const rows = await db
      .select()
      .from(finalFeedback)
      .where(
        and(
          eq(finalFeedback.id, validId),
          inArray(finalFeedback.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Final feedback not found");
  }

  async validateFinalFeedback(tx, record, user) {
    await requireInternship(tx, record.internshipId, user);
  }

  async createFinalFeedback(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData = FinalFeedbackValidator.validateCreateFinalFeedback(data);

    return db.transaction(async (tx) => {
      await this.validateFinalFeedback(tx, validData, user);
      const [createdFinalFeedback] = await tx
        .insert(finalFeedback)
        .values({ ...validData, submissionDate: sql`CURRENT_DATE` })
        .returning();
      return createdFinalFeedback;
    });
  }

  async updateFinalFeedback(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = FinalFeedbackValidator.validateId(id);
    const validData = FinalFeedbackValidator.validateUpdateFinalFeedback(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(finalFeedback)
          .where(
            and(
              eq(finalFeedback.id, validId),
              inArray(
                finalFeedback.internshipId,
                accessibleInternshipIds(user),
              ),
            ),
          )
          .for("update"),
      );
      await this.validateFinalFeedback(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(finalFeedback)
        .set(validData)
        .where(
          and(
            eq(finalFeedback.id, validId),
            inArray(finalFeedback.internshipId, accessibleInternshipIds(user)),
          ),
        )
        .returning();
      return requireRecord(rows, "Final feedback not found");
    });
  }

  async deleteFinalFeedback(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = FinalFeedbackValidator.validateId(id);
    const rows = await db
      .delete(finalFeedback)
      .where(
        and(
          eq(finalFeedback.id, validId),
          inArray(finalFeedback.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: finalFeedback.id });
    requireRecord(rows, "Final feedback not found");
  }
}

export default new FinalFeedbackService();
