import "dotenv/config";
import { z } from "zod";
const schema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    CLIENT_URL: z
      .url({ protocol: /^https?$/ })
      .refine((v) => new URL(v).origin === v),
    JWT_SECRET: z.string().trim().min(32),
    JWT_REFRESH_SECRET: z.string().trim().min(32),
    DB_POOL_MAX: z.coerce.number().int().positive().max(100).default(10),
  })
  .refine((v) => v.JWT_SECRET !== v.JWT_REFRESH_SECRET, {
    path: ["JWT_REFRESH_SECRET"],
  })
  .refine(
    (v) => v.NODE_ENV !== "production" || v.CLIENT_URL.startsWith("https://"),
    { path: ["CLIENT_URL"] },
  );
export function parseEnv(input) {
  const r = schema.safeParse(input);
  if (!r.success)
    throw Error(
      "Invalid settings in server/.env: " +
        [...new Set(r.error.issues.map((i) => i.path.join(".")))].join(", "),
    );
  return Object.freeze(r.data);
}
export const env = parseEnv(process.env);
