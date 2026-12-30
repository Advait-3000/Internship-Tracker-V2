import { z } from "zod";
import { birth, phone } from "./auth.validation.js";
import { pagination, webAddress, hasChanges } from "./commonValidation.js";

const filters = z.strictObject({
  ...pagination,
  search: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().toLowerCase().pipe(z.email()).optional(),
  departmentId: z.uuid().optional(),
  roleId: z.uuid().optional(),
});

const profile = z
  .strictObject({
    fullName: z.string().trim().min(2).max(255),
    address: z.string().trim().min(1).max(1000),
    gender: z.string().trim().min(1).max(40),
    mobileNumber: phone,
    dateOfBirth: birth,
    imageUrl: webAddress,
  })
  .partial();

const academic = profile.extend({
  rollNumber: z.string().trim().min(1).max(60).optional(),
  universityRegistrationNumber: z.string().trim().min(1).max(60).optional(),
  academicYearId: z.uuid().optional(),
  semesterId: z.uuid().optional(),
  divisionId: z.uuid().optional(),
  studentStatusId: z.uuid().optional(),
  facultyMentorId: z.uuid().optional(),
});

const administration = academic.extend({ departmentId: z.uuid().optional() });

export class UserValidator {
  static validateId(id) {
    return z.uuid().parse(id);
  }

  static validateGetUsersQuery(query) {
    return filters.parse(query);
  }

  static validateUpdateUser(data, role) {
    const schema =
      role === "superadmin"
        ? administration
        : role === "admin"
          ? academic
          : profile;
    return schema.refine(hasChanges, "Supply at least one field").parse(data);
  }

  static validateRole(data) {
    return z
      .strictObject({
        role: z.enum(["admin", "student", "faculty", "company", "mentors"]),
      })
      .parse(data);
  }
}
