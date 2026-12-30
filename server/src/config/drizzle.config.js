import dotenv from "dotenv";
dotenv.config();
if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL before using Drizzle");

export default {
  schema: "./src/drizzle/schema/*.schema.js",
  out: "./src/drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
};
