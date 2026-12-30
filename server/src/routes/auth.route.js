import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as auth from "../controllers/auth.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();
const limit = rateLimit({
  windowMs: 900000,
  limit: 15,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Too many attempts. Try again later." },
});
router.get("/options", auth.options);
router.post("/register", limit, auth.register);
router.post("/login", limit, auth.login);
router.get("/me", verifyJWT, auth.me);
router.post("/refresh-token", limit, auth.refresh);
router.post(["/logout", "/logout-all"], auth.logout);
export default router;
