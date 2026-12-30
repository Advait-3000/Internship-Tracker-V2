import { and, eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db } from "../config/db.js";
import {
  users,
  roles,
  departments,
  academicYears,
  semesters,
  divisions,
} from "../drizzle/index.js";
import { ApiError } from "../utils/ApiError.js";
import { issue, verify, digest } from "../utils/jwt.helper.js";
import * as validation from "../validations/auth.validation.js";

const fields = {
  id: users.id,
  fullName: users.fullName,
  email: users.email,
  departmentId: users.departmentId,
  role: roles.roleName,
};

function account(where, credentials = false) {
  return db
    .select(
      credentials ? { ...fields, passwordHash: users.passwordHash } : fields,
    )
    .from(users)
    .innerJoin(roles, eq(users.roleId, roles.id))
    .where(where)
    .limit(1);
}

function normalize(user) {
  if (!user) throw new ApiError(401, "Session expired");
  return {
    ...user,
    name: user.fullName,
    role: user.role === "mentors" ? "mentor" : user.role,
  };
}

export async function options() {
  const result = {};
  for (const [key, table, label] of [
    ["department", departments, departments.departmentName],
    ["academicYear", academicYears, academicYears.yearName],
    ["semester", semesters, semesters.semesterName],
    ["division", divisions, divisions.divisionName],
  ])
    result[key] = await db
      .select({ id: table.id, label })
      .from(table)
      .orderBy(label)
      .limit(500);
  return result;
}

export async function register(body) {
  const { password, role, ...data } = validation.register.parse(body);
  const [student] = await db
    .select({ id: roles.id })
    .from(roles)
    .where(eq(roles.roleName, "student"));
  if (!student)
    throw new ApiError(503, "Student role missing. Seed the database.");
  const passwordHash = await bcrypt.hash(password, 12);
  const id = crypto.randomUUID();
  const tokens = issue(id);
  await db.insert(users).values({
    ...data,
    id,
    passwordHash,
    roleId: student.id,
    refreshToken: tokens.hash,
  });
  return {
    user: normalize({
      id,
      fullName: data.fullName,
      email: data.email,
      role: "student",
    }),
    tokens,
  };
}
const dummy = bcrypt.hashSync(crypto.randomUUID(), 12);

export async function login(body) {
  const { email, password, rememberMe } = validation.login.parse(body);
  const [row] = await account(eq(users.email, email), true);
  if (!(await bcrypt.compare(password, row?.passwordHash ?? dummy)) || !row)
    throw new ApiError(401, "Invalid email or password");
  const { passwordHash, ...user } = row;
  const tokens = issue(user.id, rememberMe);
  const [saved] = await db
    .update(users)
    .set({ refreshToken: tokens.hash })
    .where(and(eq(users.id, user.id), eq(users.passwordHash, passwordHash)))
    .returning({ id: users.id });
  if (!saved) throw new ApiError(401, "Please sign in again");
  return { user: normalize(user), tokens, rememberMe };
}

export async function current(token) {
  const { sub, sid } = verify(token, "access");
  const [row] = await account(
    and(eq(users.id, sub), eq(users.refreshToken, sid)),
  );
  return normalize(row);
}

export async function refresh(token) {
  const { sub, rememberMe } = verify(token, "refresh");
  const tokens = issue(sub, rememberMe);
  const [row] = await account(eq(users.id, sub));
  const user = normalize(row);
  const [saved] = await db
    .update(users)
    .set({ refreshToken: tokens.hash })
    .where(and(eq(users.id, sub), eq(users.refreshToken, digest(token))))
    .returning({ id: users.id });
  if (!saved) throw new ApiError(401, "Session expired");
  return { user, tokens, rememberMe };
}

export async function logout(token) {
  if (typeof token === "string")
    await db
      .update(users)
      .set({ refreshToken: null })
      .where(eq(users.refreshToken, digest(token)));
}
