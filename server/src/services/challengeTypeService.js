import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { challengeTypes } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { ChallengeTypeValidator } from "../validations/challengeTypeValidation.js";

class ChallengeTypeService {
  async getChallengeTypes(filters = {}, user) {
    const { page, limit } = ChallengeTypeValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(challengeTypes)
      .orderBy(desc(challengeTypes.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getChallengeTypeById(id, user) {
    const validId = ChallengeTypeValidator.validateId(id);
    const rows = await db
      .select()
      .from(challengeTypes)
      .where(eq(challengeTypes.id, validId));
    return requireRecord(rows, "Challenge type not found");
  }

  async createChallengeType(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = ChallengeTypeValidator.validateCreateChallengeType(data);

    const [createdChallengeType] = await db
      .insert(challengeTypes)
      .values(validData)
      .returning();
    return createdChallengeType;
  }

  async updateChallengeType(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = ChallengeTypeValidator.validateId(id);
    const validData = ChallengeTypeValidator.validateUpdateChallengeType(data);
    const rows = await db
      .update(challengeTypes)
      .set(validData)
      .where(eq(challengeTypes.id, validId))
      .returning();
    return requireRecord(rows, "Challenge type not found");
  }

  async deleteChallengeType(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = ChallengeTypeValidator.validateId(id);
    const rows = await db
      .delete(challengeTypes)
      .where(eq(challengeTypes.id, validId))
      .returning({ id: challengeTypes.id });
    requireRecord(rows, "Challenge type not found");
  }
}

export default new ChallengeTypeService();
