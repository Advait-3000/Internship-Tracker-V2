import { and, eq, ilike, inArray, getTableColumns, desc } from "drizzle-orm";
import { db } from "../config/db.js";
import { users, roles, internships } from "../drizzle/index.js";
import { UserValidator } from "../validations/userValidation.js";
import { ApiError } from "../utils/ApiError.js";
import {
  requireRecord,
  requireRole,
  isAdministrator,
  internshipAccess,
  departmentStudents,
} from "../utils/accessControl.js";

const { passwordHash, refreshToken, ...profile } = getTableColumns(users);
const summary = {
  id: users.id,
  fullName: users.fullName,
  email: users.email,
  departmentId: users.departmentId,
  imageUrl: users.imageUrl,
};

class UserService {
  directoryAccess(user) {
    if (user.role === "superadmin") return undefined;
    if (user.role === "admin")
      return inArray(users.id, departmentStudents(user));
    requireRole(user, "faculty", "mentor", "company");
    const assignedStudents = db
      .select({ id: internships.studentId })
      .from(internships)
      .where(internshipAccess(user));
    return inArray(users.id, assignedStudents);
  }

  async getAllUsers(filters, user, roleName) {
    const { page, limit, search, email, departmentId, roleId } =
      UserValidator.validateGetUsersQuery(filters);
    const conditions = [this.directoryAccess(user)];
    if (search) conditions.push(ilike(users.fullName, "%" + search + "%"));
    if (email) conditions.push(eq(users.email, email));
    if (departmentId) conditions.push(eq(users.departmentId, departmentId));
    if (roleId) conditions.push(eq(users.roleId, roleId));
    if (roleName) conditions.push(eq(roles.roleName, roleName));

    const fields = isAdministrator(user) ? profile : summary;
    const rows = await db
      .select({ ...fields, role: roles.roleName })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(and(...conditions))
      .orderBy(desc(users.createdAt), users.id)
      .limit(limit + 1)
      .offset((page - 1) * limit);

    return {
      records: rows.slice(0, limit),
      page,
      limit,
      hasMore: rows.length > limit,
    };
  }

  async getUsersByDepartmentId(departmentId, user, filters) {
    return this.getAllUsers(
      { ...filters, departmentId: UserValidator.validateId(departmentId) },
      user,
    );
  }

  async getUserByRole(roleId, user, filters) {
    return this.getAllUsers(
      { ...filters, roleId: UserValidator.validateId(roleId) },
      user,
    );
  }

  async getFacultyStudents(user, filters) {
    requireRole(user, "faculty");
    return this.getAllUsers(filters, user, "student");
  }

  async getUserById(id, user, roleName) {
    const userId = UserValidator.validateId(id);
    const conditions = [eq(users.id, userId)];
    if (userId !== user.id) conditions.push(this.directoryAccess(user));
    if (roleName) conditions.push(eq(roles.roleName, roleName));
    const fields =
      userId === user.id || isAdministrator(user) ? profile : summary;
    const rows = await db
      .select({ ...fields, role: roles.roleName })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(and(...conditions));
    return requireRecord(rows, "User not found");
  }

  async updateUser(id, data, user) {
    const userId = UserValidator.validateId(id);
    const conditions = [eq(users.id, userId)];
    if (userId !== user.id) {
      requireRole(user, "admin", "superadmin");
      conditions.push(this.directoryAccess(user));
      if (user.role === "admin") {
        const studentRole = db
          .select({ id: roles.id })
          .from(roles)
          .where(eq(roles.roleName, "student"));
        conditions.push(inArray(users.roleId, studentRole));
      }
    }
    const validData = UserValidator.validateUpdateUser(data, user.role);
    const rows = await db
      .update(users)
      .set({ ...validData, updatedAt: new Date() })
      .where(and(...conditions))
      .returning(profile);
    return requireRecord(rows, "User not found");
  }

  async updateRole(id, data, user) {
    requireRole(user, "superadmin");
    const userId = UserValidator.validateId(id);
    if (user.id === userId)
      throw new ApiError(403, "Cannot change your own role");
    const { role } = UserValidator.validateRole(data);
    const target = requireRecord(
      await db.select().from(roles).where(eq(roles.roleName, role)),
      "Role not found",
    );
    const rows = await db
      .update(users)
      .set({ roleId: target.id, refreshToken: null, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning(summary);
    return requireRecord(rows, "User not found");
  }

  async deleteUser(id, user) {
    requireRole(user, "superadmin");
    const userId = UserValidator.validateId(id);
    if (user.id === userId)
      throw new ApiError(403, "Cannot delete your own account");
    const rows = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    requireRecord(rows, "User not found");
  }
}

export default new UserService();
