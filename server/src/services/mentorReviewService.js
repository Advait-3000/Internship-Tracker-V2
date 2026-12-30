import { db } from "../config/db.js";
import { and, eq, inArray, desc, sql } from "drizzle-orm";
import { internships, weeklyReports, mentorReviews } from "../drizzle/index.js";
import { ApiError } from "../utils/ApiError.js";
import {
  requireRole,
  requireRecord,
  internshipAccess,
  accessibleInternshipIds,
} from "../utils/accessControl.js";
import { MentorReviewValidator } from "../validations/mentorReviewValidation.js";

class MentorReviewService {
  async getMentorReviews(filters = {}, user) {
    const { page, limit, ...criteria } =
      MentorReviewValidator.validateFilters(filters);
    const conditions = [
      inArray(
        mentorReviews.weeklyReportId,
        db
          .select({ id: weeklyReports.id })
          .from(weeklyReports)
          .where(
            inArray(weeklyReports.internshipId, accessibleInternshipIds(user)),
          ),
      ),
    ];
    if (criteria.weeklyReportId)
      conditions.push(
        eq(mentorReviews.weeklyReportId, criteria.weeklyReportId),
      );
    if (criteria.companyMentorId)
      conditions.push(
        eq(mentorReviews.companyMentorId, criteria.companyMentorId),
      );

    const records = await db
      .select()
      .from(mentorReviews)
      .where(and(...conditions))
      .orderBy(desc(mentorReviews.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getMentorReviewById(id, user) {
    const validId = MentorReviewValidator.validateId(id);
    const rows = await db
      .select()
      .from(mentorReviews)
      .where(
        and(
          eq(mentorReviews.id, validId),
          inArray(
            mentorReviews.weeklyReportId,
            db
              .select({ id: weeklyReports.id })
              .from(weeklyReports)
              .where(
                inArray(
                  weeklyReports.internshipId,
                  accessibleInternshipIds(user),
                ),
              ),
          ),
        ),
      );
    return requireRecord(rows, "Mentor review not found");
  }

  async validateMentorReview(tx, record, user) {
    const rows = await tx
      .select({ mentorId: internships.companyMentorId })
      .from(weeklyReports)
      .innerJoin(internships, eq(internships.id, weeklyReports.internshipId))
      .where(
        and(
          eq(weeklyReports.id, record.weeklyReportId),
          internshipAccess(user),
        ),
      )
      .for("share");
    const { mentorId } = requireRecord(rows);
    if (
      !mentorId ||
      (record.companyMentorId && record.companyMentorId !== mentorId)
    )
      throw new ApiError(422, "Invalid mentor assignment");
    return mentorId;
  }

  async createMentorReview(data, user) {
    requireRole(user, "mentor", "admin", "superadmin");
    const validData = MentorReviewValidator.validateCreateMentorReview(data);

    return db.transaction(async (tx) => {
      const mentorId = await this.validateMentorReview(tx, validData, user);
      const [createdMentorReview] = await tx
        .insert(mentorReviews)
        .values({
          ...validData,
          companyMentorId: mentorId,
          reviewed: true,
          reviewDate: sql`CURRENT_DATE`,
        })
        .returning();
      return createdMentorReview;
    });
  }

  async updateMentorReview(id, data, user) {
    requireRole(user, "mentor", "admin", "superadmin");
    const validId = MentorReviewValidator.validateId(id);
    const validData = MentorReviewValidator.validateUpdateMentorReview(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(mentorReviews)
          .where(
            and(
              eq(mentorReviews.id, validId),
              inArray(
                mentorReviews.weeklyReportId,
                db
                  .select({ id: weeklyReports.id })
                  .from(weeklyReports)
                  .where(
                    inArray(
                      weeklyReports.internshipId,
                      accessibleInternshipIds(user),
                    ),
                  ),
              ),
            ),
          )
          .for("update"),
      );
      const mentorId = await this.validateMentorReview(
        tx,
        { ...existing, ...validData },
        user,
      );
      const rows = await tx
        .update(mentorReviews)
        .set({
          ...validData,
          companyMentorId: mentorId,
          reviewed: true,
          reviewDate: sql`CURRENT_DATE`,
        })
        .where(
          and(
            eq(mentorReviews.id, validId),
            inArray(
              mentorReviews.weeklyReportId,
              db
                .select({ id: weeklyReports.id })
                .from(weeklyReports)
                .where(
                  inArray(
                    weeklyReports.internshipId,
                    accessibleInternshipIds(user),
                  ),
                ),
            ),
          ),
        )
        .returning();
      return requireRecord(rows, "Mentor review not found");
    });
  }

  async deleteMentorReview(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = MentorReviewValidator.validateId(id);
    const rows = await db
      .delete(mentorReviews)
      .where(
        and(
          eq(mentorReviews.id, validId),
          inArray(
            mentorReviews.weeklyReportId,
            db
              .select({ id: weeklyReports.id })
              .from(weeklyReports)
              .where(
                inArray(
                  weeklyReports.internshipId,
                  accessibleInternshipIds(user),
                ),
              ),
          ),
        ),
      )
      .returning({ id: mentorReviews.id });
    requireRecord(rows, "Mentor review not found");
  }
}

export default new MentorReviewService();
