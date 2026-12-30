import cors from "cors";
import { env } from "./env.js";
import { ApiError } from "../utils/ApiError.js";
export default cors({
  credentials: true,
  origin(origin, done) {
    if (!origin || origin === env.CLIENT_URL) return done(null, true);
    done(new ApiError(403, "Origin not allowed"));
  },
});
