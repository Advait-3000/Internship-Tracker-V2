import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";
import { randomUUID } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import cors from "./src/config/cors.js";
import router from "./src/routeMap.js";
import { connectDB } from "./src/config/db.js";
import { errorHandler } from "./src/middlewares/error.middleware.js";
const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  req.id = randomUUID();
  res.set({ "X-Request-ID": req.id, "Cache-Control": "no-store" });
  next();
});
app.use(helmet(), cors, compression());
app.get("/", (req, res) => res.json({ success: true }));
app.get("/ready", async (req, res) => {
  try {
    await connectDB();
    res.json({ success: true });
  } catch {
    res.status(503).json({ success: false });
  }
});
app.use(
  "/api",
  rateLimit({
    windowMs: 60000,
    limit: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests" },
  }),
  express.json({ limit: "100kb" }),
  cookieParser(),
  router,
);
app.use((req, res) =>
  res.status(404).json({ success: false, message: "Route not found" }),
);
app.use(errorHandler);
export default app;
