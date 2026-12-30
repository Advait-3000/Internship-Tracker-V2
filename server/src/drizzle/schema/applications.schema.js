import {
  pgTable,
  uuid,
  text,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";
import { companies } from "./companies.schema.js";
export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    studentId: uuid("student_id")
      .notNull()
      .references(() => users.id),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id),
    position: text("position").notNull(),
    resumeUrl: text("resume_url"),
    coverLetter: text("cover_letter"),
    status: text("status", {
      enum: ["pending", "accepted", "rejected", "withdrawn"],
    })
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("application_position").on(
      t.studentId,
      t.companyId,
      t.position,
    ),
    index("application_company").on(t.companyId, t.status),
  ],
);
