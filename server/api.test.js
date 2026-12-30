import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
Object.assign(process.env, {
  NODE_ENV: "test",
  DATABASE_URL: "postgres://test:test@localhost:1/test",
  CLIENT_URL: "http://localhost:5173",
  JWT_SECRET: randomBytes(32).toString("hex"),
  JWT_REFRESH_SECRET: randomBytes(32).toString("hex"),
});
const { default: app } = await import("./app.js");
const { pool } = await import("./src/config/db.js");
const { parseEnv } = await import("./src/config/env.js");
const { issue, verify } = await import("./src/utils/jwt.helper.js");
const { WeeklyReportValidator } =
  await import("./src/validations/weeklyReportValidation.js");
const { accessibleInternshipIds } =
  await import("./src/utils/accessControl.js");
const { register } = await import("./src/validations/auth.validation.js");
const user = { role: "student", id: randomUUID() };
after(() => pool.end());
// Exercise the Express middleware stack without opening a network listener.
function get(path, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const socket = new Socket();
    Object.defineProperty(socket, "remoteAddress", { value: "127.0.0.1" });
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = path;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
    );
    if (body) req.headers["content-length"] = String(Buffer.byteLength(body));
    const res = new ServerResponse(req);
    res.end = function (chunk) {
      this.emit("finish");
      resolve({
        status: this.statusCode,
        text: () => String(chunk),
        headers: this.getHeaders(),
      });
    };
    req.on("error", reject);
    app(req, res);
    if (body) req.push(Buffer.from(body));
    req.push(null);
  });
}
const post = (path, data) =>
  get("/api" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: data,
  });
test("configuration rejects reused secrets and invalid origins", () => {
  assert.throws(() =>
    parseEnv({ ...process.env, JWT_SECRET: process.env.JWT_REFRESH_SECRET }),
  );
  assert.throws(() =>
    parseEnv({ ...process.env, CLIENT_URL: "http://test/path" }),
  );
});
test("tokens are distinct and restricted to the intended purpose", () => {
  const tokens = issue(user.id);
  assert.equal(verify(tokens.accessToken, "access").sub, user.id);
  assert.equal(verify(tokens.refreshToken, "refresh").sub, user.id);
  assert.throws(() => verify(tokens.refreshToken, "access"));
  assert.notEqual(tokens.hash, issue(user.id).hash);
});
test("auth normalization and strict registration", async () => {
  const body = {
    email: " TEST@example.com ",
    password: "valid test password",
    fullName: "Test User",
  };
  assert.equal(register.parse(body).email, "test@example.com");
  for (const extra of [
    { role: "admin" },
    { roleId: user.id },
    { password: "x".repeat(73) },
    { dateOfBirth: "2025-02-29" },
  ]) {
    const response = await post(
      "/auth/register",
      JSON.stringify({ ...body, ...extra }),
    );
    assert.equal(response.status, 400);
    assert.ok(!(await response.text()).includes(body.password));
  }
});
test("HTTP errors, limits and CORS", async () => {
  assert.equal((await get("/")).status, 200);
  assert.equal(
    (await get("/", { headers: { origin: "https://other.example" } })).status,
    403,
  );
  assert.equal((await post("/auth/login", "{")).status, 400);
  assert.equal(
    (await post("/auth/login", JSON.stringify({ data: "a".repeat(110000) })))
      .status,
    413,
  );
  assert.equal((await post("/auth/refresh-token", "{}")).status, 401);
  assert.equal(
    (
      await get("/api/auth/me", {
        headers: { authorization: "Bearer invalid" },
      })
    ).status,
    401,
  );
});
const paths = [
  "departments",
  "branches",
  "academic-years",
  "divisions",
  "semesters",
  "student-statuses",
  "internship-modes",
  "internship-types",
  "internship-statuses",
  "project-statuses",
  "challenge-types",
  "document-types",
  "companies",
  "faculty-mentors",
  "company-mentors",
  "mentors",
  "roles",
  "internships",
  "projects",
  "daily-work-logs",
  "attendance",
  "weekly-reports",
  "reports",
  "learning-outcomes",
  "student-challenges",
  "documents",
  "final-feedback",
  "final-feedbacks",
  "mentor-reviews",
  "evaluations",
  "notifications",
  "applications",
];
test("all modules require a session", async () => {
  for (const path of paths)
    assert.equal((await get("/api/" + path)).status, 401, path);
});
test("internship queries restrict admins to their department and mentors to assigned students", () => {
  const departmentId = randomUUID();
  const scoped = accessibleInternshipIds({
    ...user,
    role: "admin",
    departmentId,
  }).toSQL();
  assert.match(scoped.sql, /department_id/);
  assert.ok(scoped.params.includes(departmentId));
  assert.throws(() => accessibleInternshipIds({ ...user, role: "admin" }));
  for (const role of ["student", "mentor", "company", "faculty"]) {
    const query = accessibleInternshipIds({ ...user, role }).toSQL();
    assert.ok(query.params.includes(user.id), role);
  }
});
test("all module lists and detail queries compile for an authenticated administrator", async (t) => {
  const tokens = issue(user.id);
  t.mock.method(pool, "query", async (config) => {
    if (
      config.text.includes('from "users" inner join "roles"') &&
      config.text.includes("refresh_token")
    )
      return {
        rows: [[user.id, "Test", "test@example.com", null, "superadmin"]],
      };
    return { rows: [] };
  });
  const headers = { cookie: "accessToken=" + tokens.accessToken };
  for (const path of paths) {
    const response = await get("/api/" + path, { headers });
    assert.equal(response.status, 200, path);
    assert.deepEqual(JSON.parse(await response.text()).data, [], path);
    const detail = await get("/api/" + path + "/" + randomUUID(), { headers });
    assert.equal(detail.status, 404, path);
  }
});
test("invalid input cannot change ownership or submit impossible values", () => {
  const valid = {
    internshipId: randomUUID(),
    weekNumber: 1,
    reportingFrom: "2026-01-01",
    reportingTo: "2026-01-07",
  };
  WeeklyReportValidator.validateCreateWeeklyReport(valid);
  for (const extra of [
    { attendancePercentage: 101 },
    { weekNumber: 0 },
    { totalHoursWorked: 169 },
    { workingDays: -1 },
    { id: user.id },
    { reportingTo: "invalid" },
  ])
    assert.throws(() =>
      WeeklyReportValidator.validateCreateWeeklyReport({ ...valid, ...extra }),
    );
  assert.throws(() =>
    WeeklyReportValidator.validateUpdateWeeklyReport({
      internshipId: randomUUID(),
    }),
  );
  assert.throws(() =>
    WeeklyReportValidator.validatePeriod({
      ...valid,
      reportingTo: "2026-01-08",
    }),
  );
  assert.throws(() =>
    WeeklyReportValidator.validatePeriod({
      ...valid,
      workingDays: 6,
      leaveTaken: 2,
    }),
  );
});
test("authenticated requests validate pagination, record IDs and permissions before querying records", async (t) => {
  const tokens = issue(user.id);
  const query = t.mock.method(pool, "query", async (config) => {
    assert.match(config.text, /from "users" inner join "roles"/);
    return { rows: [[user.id, "Test", "test@example.com", null, user.role]] };
  });
  for (const [path, method, status] of [
    ["/companies", "POST", 403],
    ["/internships?limit=101", "GET", 400],
    ["/students/" + randomUUID(), "GET", 403],
    ["/users/me-invalid", "GET", 400],
    ["/notifications/" + randomUUID() + "/read", "GET", 404],
    ["/weekly-reports?page=0", "GET", 400],
  ]) {
    const res = await get("/api" + path, {
      method,
      headers: { cookie: "accessToken=" + tokens.accessToken },
    });
    assert.equal(res.status, status, path);
  }
  assert.equal(query.mock.callCount(), 6);
});
