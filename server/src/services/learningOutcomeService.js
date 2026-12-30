import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { learningOutcomes } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { LearningOutcomeValidator } from "../validations/learningOutcomeValidation.js";

class LearningOutcomeService {
  async getLearningOutcomes(filters = {}, user) {
    const { page, limit, ...criteria } =
      LearningOutcomeValidator.validateFilters(filters);
    const conditions = [
      inArray(learningOutcomes.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(learningOutcomes.internshipId, criteria.internshipId));

    const records = await db
      .select()
      .from(learningOutcomes)
      .where(and(...conditions))
      .orderBy(desc(learningOutcomes.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getLearningOutcomeById(id, user) {
    const validId = LearningOutcomeValidator.validateId(id);
    const rows = await db
      .select()
      .from(learningOutcomes)
      .where(
        and(
          eq(learningOutcomes.id, validId),
          inArray(learningOutcomes.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Learning outcome not found");
  }

  async validateLearningOutcome(tx, record, user) {
    await requireInternship(tx, record.internshipId, user);
  }

  async createLearningOutcome(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData =
      LearningOutcomeValidator.validateCreateLearningOutcome(data);

    return db.transaction(async (tx) => {
      await this.validateLearningOutcome(tx, validData, user);
      const [createdLearningOutcome] = await tx
        .insert(learningOutcomes)
        .values(validData)
        .returning();
      return createdLearningOutcome;
    });
  }

  async updateLearningOutcome(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = LearningOutcomeValidator.validateId(id);
    const validData =
      LearningOutcomeValidator.validateUpdateLearningOutcome(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(learningOutcomes)
          .where(
            and(
              eq(learningOutcomes.id, validId),
              inArray(
                learningOutcomes.internshipId,
                accessibleInternshipIds(user),
              ),
            ),
          )
          .for("update"),
      );
      await this.validateLearningOutcome(
        tx,
        { ...existing, ...validData },
        user,
      );
      const rows = await tx
        .update(learningOutcomes)
        .set(validData)
        .where(
          and(
            eq(learningOutcomes.id, validId),
            inArray(
              learningOutcomes.internshipId,
              accessibleInternshipIds(user),
            ),
          ),
        )
        .returning();
      return requireRecord(rows, "Learning outcome not found");
    });
  }

  async deleteLearningOutcome(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = LearningOutcomeValidator.validateId(id);
    const rows = await db
      .delete(learningOutcomes)
      .where(
        and(
          eq(learningOutcomes.id, validId),
          inArray(learningOutcomes.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: learningOutcomes.id });
    requireRecord(rows, "Learning outcome not found");
  }
}

export default new LearningOutcomeService();
