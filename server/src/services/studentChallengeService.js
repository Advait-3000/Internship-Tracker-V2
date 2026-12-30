import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { studentChallenges } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { StudentChallengeValidator } from "../validations/studentChallengeValidation.js";

class StudentChallengeService {
  async getStudentChallenges(filters = {}, user) {
    const { page, limit, ...criteria } =
      StudentChallengeValidator.validateFilters(filters);
    const conditions = [
      inArray(studentChallenges.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(
        eq(studentChallenges.internshipId, criteria.internshipId),
      );
    if (criteria.challengeTypeId)
      conditions.push(
        eq(studentChallenges.challengeTypeId, criteria.challengeTypeId),
      );

    const records = await db
      .select()
      .from(studentChallenges)
      .where(and(...conditions))
      .orderBy(desc(studentChallenges.createdAt), desc(studentChallenges.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getStudentChallengeById(id, user) {
    const validId = StudentChallengeValidator.validateId(id);
    const rows = await db
      .select()
      .from(studentChallenges)
      .where(
        and(
          eq(studentChallenges.id, validId),
          inArray(
            studentChallenges.internshipId,
            accessibleInternshipIds(user),
          ),
        ),
      );
    return requireRecord(rows, "Student challenge not found");
  }

  async validateStudentChallenge(tx, record, user) {
    await requireInternship(tx, record.internshipId, user);
  }

  async createStudentChallenge(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData =
      StudentChallengeValidator.validateCreateStudentChallenge(data);

    return db.transaction(async (tx) => {
      await this.validateStudentChallenge(tx, validData, user);
      const [createdStudentChallenge] = await tx
        .insert(studentChallenges)
        .values({ ...validData, createdAt: new Date() })
        .returning();
      return createdStudentChallenge;
    });
  }

  async updateStudentChallenge(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = StudentChallengeValidator.validateId(id);
    const validData =
      StudentChallengeValidator.validateUpdateStudentChallenge(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(studentChallenges)
          .where(
            and(
              eq(studentChallenges.id, validId),
              inArray(
                studentChallenges.internshipId,
                accessibleInternshipIds(user),
              ),
            ),
          )
          .for("update"),
      );
      await this.validateStudentChallenge(
        tx,
        { ...existing, ...validData },
        user,
      );
      const rows = await tx
        .update(studentChallenges)
        .set(validData)
        .where(
          and(
            eq(studentChallenges.id, validId),
            inArray(
              studentChallenges.internshipId,
              accessibleInternshipIds(user),
            ),
          ),
        )
        .returning();
      return requireRecord(rows, "Student challenge not found");
    });
  }

  async deleteStudentChallenge(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = StudentChallengeValidator.validateId(id);
    const rows = await db
      .delete(studentChallenges)
      .where(
        and(
          eq(studentChallenges.id, validId),
          inArray(
            studentChallenges.internshipId,
            accessibleInternshipIds(user),
          ),
        ),
      )
      .returning({ id: studentChallenges.id });
    requireRecord(rows, "Student challenge not found");
  }
}

export default new StudentChallengeService();
