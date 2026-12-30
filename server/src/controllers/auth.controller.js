import * as auth from "../services/auth.service.js";
import { env } from "../config/env.js";
const cookie = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
};
const refreshCookie = { ...cookie, path: "/api/auth" };

function session(res, { user, tokens, rememberMe }, status = 200) {
  res
    .cookie("accessToken", tokens.accessToken, { ...cookie, maxAge: 900000 })
    .cookie(
      "refreshToken",
      tokens.refreshToken,
      rememberMe ? { ...refreshCookie, maxAge: 604800000 } : refreshCookie,
    )
    .status(status)
    .json({ success: true, data: { user } });
}

export const login = async (req, res) =>
  session(res, await auth.login(req.body));

export const register = async (req, res) =>
  session(res, await auth.register(req.body), 201);

export const refresh = async (req, res) =>
  session(res, await auth.refresh(req.cookies.refreshToken));

export const options = async (req, res) =>
  res.json({ success: true, data: await auth.options() });

export const me = (req, res) =>
  res.json({ success: true, data: { user: req.user } });

export async function logout(req, res) {
  await auth.logout(req.cookies.refreshToken);
  res
    .clearCookie("accessToken", cookie)
    .clearCookie("refreshToken", refreshCookie)
    .json({ success: true });
}
