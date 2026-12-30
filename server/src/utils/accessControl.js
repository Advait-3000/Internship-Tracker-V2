import { and, eq, inArray } from "drizzle-orm";
import { db } from "../config/db.js";
import {
  users,
  roles,
  internships,
  companies,
  companyMentors,
  facultyMentors,
} from "../drizzle/index.js";
import { ApiError } from "./ApiError.js";

export function isAdministrator(user) {
  return user.role === "admin" || user.role === "superadmin";
}

export function requireRole(user, ...allowedRoles) {
  if (!allowedRoles.includes(user.role))
    throw new ApiError(403, "Permission denied");
}

export function requireRecord(rows, message = "Record not found") {
  if (!rows.length) throw new ApiError(404, message);
  return rows[0];
}

export function departmentStudents(user) {
  if (!user.departmentId)
    throw new ApiError(403, "Administrator has no department");
  return db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.departmentId, user.departmentId));
}

export function assignedCompanies(user) {
  return db
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.userId, user.id));
}

export function internshipAccess(user) {
  switch (user.role) {
    case "superadmin":
      return undefined;
    case "admin":
      return inArray(internships.studentId, departmentStudents(user));
    case "student":
      return eq(internships.studentId, user.id);
    case "faculty": {
      const mentors = db
        .select({ id: facultyMentors.id })
        .from(facultyMentors)
        .where(eq(facultyMentors.userId, user.id));
      return inArray(internships.facultyMentorId, mentors);
    }
    case "mentor": {
      const mentors = db
        .select({ id: companyMentors.id })
        .from(companyMentors)
        .where(eq(companyMentors.userId, user.id));
      return inArray(internships.companyMentorId, mentors);
    }
    case "company":
      return inArray(internships.companyId, assignedCompanies(user));
    default:
      throw new ApiError(403, "Access denied");
  }
}

export function accessibleInternshipIds(user) {
  return db
    .select({ id: internships.id })
    .from(internships)
    .where(internshipAccess(user));
}

export async function requireInternship(tx, internshipId, user) {
  const rows = await tx
    .select()
    .from(internships)
    .where(and(eq(internships.id, internshipId), internshipAccess(user)))
    .for("share");
  return requireRecord(rows, "Internship not found");
}

export async function requireAccountRole(tx, userId, role, user) {
  const rows = await tx
    .select({ id: users.id })
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(
      and(
        eq(users.id, userId),
        eq(roles.roleName, role),
        user.role === "admin"
          ? inArray(users.id, departmentStudents(user))
          : undefined,
      ),
    )
    .for("share");
  if (!rows.length)
    throw new ApiError(422, "Account does not match assignment");
}
