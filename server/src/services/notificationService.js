import { db } from "../config/db.js";
import { and, eq, inArray, desc } from "drizzle-orm";
import { notifications, users } from "../drizzle/index.js";
import {
  requireRole,
  requireRecord,
  departmentStudents,
} from "../utils/accessControl.js";
import { NotificationValidator } from "../validations/notificationValidation.js";

class NotificationService {
  async getNotifications(filters = {}, user) {
    const { page, limit } = NotificationValidator.validateFilters(filters);
    const conditions = [eq(notifications.userId, user.id)];

    const records = await db
      .select()
      .from(notifications)
      .where(and(...conditions))
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: records.slice(0, limit),
      page,
      limit,
      hasMore: records.length > limit,
    };
  }

  async getNotificationById(id, user) {
    const validId = NotificationValidator.validateId(id);
    const rows = await db
      .select()
      .from(notifications)
      .where(
        and(eq(notifications.id, validId), eq(notifications.userId, user.id)),
      );
    return requireRecord(rows, "Notification not found");
  }

  async validateNotification(tx, record, user) {
    if (user.role === "admin")
      requireRecord(
        await tx
          .select({ id: users.id })
          .from(users)
          .where(
            and(
              eq(users.id, record.userId),
              inArray(users.id, departmentStudents(user)),
            ),
          ),
      );
  }

  async createNotification(data, user) {
    requireRole(user, "admin", "superadmin");
    const validData = NotificationValidator.validateCreateNotification(data);

    return db.transaction(async (tx) => {
      await this.validateNotification(tx, validData, user);
      const [createdNotification] = await tx
        .insert(notifications)
        .values({ ...validData, createdAt: new Date(), isRead: false })
        .returning();
      return createdNotification;
    });
  }

  async markAsRead(id, user) {
    const validId = NotificationValidator.validateId(id);
    const rows = await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(eq(notifications.id, validId), eq(notifications.userId, user.id)),
      )
      .returning();
    return requireRecord(rows);
  }
}

export default new NotificationService();
