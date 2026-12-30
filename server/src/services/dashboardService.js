import { and, eq, count } from "drizzle-orm";
import { db } from "../config/db.js";
import { internships, notifications } from "../drizzle/index.js";
import { internshipAccess } from "../utils/accessControl.js";

class DashboardService {
  async getStats(user) {
    const [placements, messages] = await Promise.all([
      db
        .select({ total: count() })
        .from(internships)
        .where(internshipAccess(user)),
      db
        .select({ total: count() })
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, user.id),
            eq(notifications.isRead, false),
          ),
        ),
    ]);
    return { internships: placements[0].total, unread: messages[0].total };
  }
}
export default new DashboardService();
