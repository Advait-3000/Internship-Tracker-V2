import { db } from "../config/db.js";
import { eq, desc } from "drizzle-orm";
import { documentTypes } from "../drizzle/index.js";
import { requireRole, requireRecord } from "../utils/accessControl.js";
import { DocumentTypeValidator } from "../validations/documentTypeValidation.js";

class DocumentTypeService {
  async getDocumentTypes(filters = {}, user) {
    const { page, limit } = DocumentTypeValidator.validateFilters(filters);

    const records = await db
      .select()
      .from(documentTypes)
      .orderBy(desc(documentTypes.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getDocumentTypeById(id, user) {
    const validId = DocumentTypeValidator.validateId(id);
    const rows = await db
      .select()
      .from(documentTypes)
      .where(eq(documentTypes.id, validId));
    return requireRecord(rows, "Document type not found");
  }

  async createDocumentType(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = DocumentTypeValidator.validateCreateDocumentType(data);

    const [createdDocumentType] = await db
      .insert(documentTypes)
      .values(validData)
      .returning();
    return createdDocumentType;
  }

  async updateDocumentType(id, data, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DocumentTypeValidator.validateId(id);
    const validData = DocumentTypeValidator.validateUpdateDocumentType(data);
    const rows = await db
      .update(documentTypes)
      .set(validData)
      .where(eq(documentTypes.id, validId))
      .returning();
    return requireRecord(rows, "Document type not found");
  }

  async deleteDocumentType(id, user) {
    requireRole(user, "admin", "superadmin");
    const validId = DocumentTypeValidator.validateId(id);
    const rows = await db
      .delete(documentTypes)
      .where(eq(documentTypes.id, validId))
      .returning({ id: documentTypes.id });
    requireRecord(rows, "Document type not found");
  }
}

export default new DocumentTypeService();
