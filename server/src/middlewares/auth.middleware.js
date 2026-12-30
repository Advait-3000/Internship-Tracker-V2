import { current } from "../services/auth.service.js";
export async function verifyJWT(req, res, next) {
  const bearer = req.get("authorization")?.match(/^Bearer (\S+)$/i);
  req.user = await current(bearer?.[1] ?? req.cookies.accessToken);
  next();
}
