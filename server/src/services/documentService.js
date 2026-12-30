import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { documents } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  accessibleInternshipIds,
  requireInternship,
} from "../utils/accessControl.js";
import { DocumentValidator } from "../validations/documentValidation.js";

class DocumentService {
  async getDocuments(filters = {}, user) {
    const { page, limit, ...criteria } =
      DocumentValidator.validateFilters(filters);
    const conditions = [
      inArray(documents.internshipId, accessibleInternshipIds(user)),
    ];
    if (criteria.internshipId)
      conditions.push(eq(documents.internshipId, criteria.internshipId));
    if (criteria.documentTypeId)
      conditions.push(eq(documents.documentTypeId, criteria.documentTypeId));

    const records = await db
      .select()
      .from(documents)
      .where(and(...conditions))
      .orderBy(desc(documents.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getDocumentById(id, user) {
    const validId = DocumentValidator.validateId(id);
    const rows = await db
      .select()
      .from(documents)
      .where(
        and(
          eq(documents.id, validId),
          inArray(documents.internshipId, accessibleInternshipIds(user)),
        ),
      );
    return requireRecord(rows, "Document not found");
  }

  async validateDocument(tx, record, user) {
    await requireInternship(tx, record.internshipId, user);
  }

  async createDocument(data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validData = DocumentValidator.validateCreateDocument(data);

    return db.transaction(async (tx) => {
      await this.validateDocument(tx, validData, user);
      const [createdDocument] = await tx
        .insert(documents)
        .values(validData)
        .returning();
      return createdDocument;
    });
  }

  async updateDocument(id, data, user) {
    requireRole(user, "student", "admin", "superadmin");
    const validId = DocumentValidator.validateId(id);
    const validData = DocumentValidator.validateUpdateDocument(data);

    return db.transaction(async (tx) => {
      const existing = requireRecord(
        await tx
          .select()
          .from(documents)
          .where(
            and(
              eq(documents.id, validId),
              inArray(documents.internshipId, accessibleInternshipIds(user)),
            ),
          )
          .for("update"),
      );
      await this.validateDocument(tx, { ...existing, ...validData }, user);
      const rows = await tx
        .update(documents)
        .set(validData)
        .where(
          and(
            eq(documents.id, validId),
            inArray(documents.internshipId, accessibleInternshipIds(user)),
          ),
        )
        .returning();
      return requireRecord(rows, "Document not found");
    });
  }

  async deleteDocument(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DocumentValidator.validateId(id);
    const rows = await db
      .delete(documents)
      .where(
        and(
          eq(documents.id, validId),
          inArray(documents.internshipId, accessibleInternshipIds(user)),
        ),
      )
      .returning({ id: documents.id });
    requireRecord(rows, "Document not found");
  }
}

export default new DocumentService();
