import jwt from "jsonwebtoken";
import { randomUUID, createHash } from "node:crypto";
import { env } from "../config/env.js";
import { ApiError } from "./ApiError.js";
export const digest = (t) => createHash("sha256").update(t).digest("hex");
const issuer = "internship-tracker";
export function issue(id, rememberMe = false) {
  const refreshToken = jwt.sign({ rememberMe }, env.JWT_REFRESH_SECRET, {
    subject: id,
    issuer,
    audience: "refresh",
    jwtid: randomUUID(),
    expiresIn: "7d",
  });
  const hash = digest(refreshToken);
  const accessToken = jwt.sign({ sid: hash }, env.JWT_SECRET, {
    subject: id,
    issuer,
    audience: "access",
    expiresIn: "15m",
  });
  return { accessToken, refreshToken, hash };
}
export function verify(token, kind) {
  try {
    if (typeof token !== "string" || token.length > 2048) throw Error();
    const claims = jwt.verify(
      token,
      kind === "access" ? env.JWT_SECRET : env.JWT_REFRESH_SECRET,
      { issuer, audience: kind, algorithms: ["HS256"] },
    );
    if (!claims.sub || !claims.exp || (kind === "access" && !claims.sid))
      throw Error();
    return claims;
  } catch {
    throw new ApiError(401, "Session invalid or expired");
  }
}
