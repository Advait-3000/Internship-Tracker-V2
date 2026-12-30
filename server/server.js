import app from "./app.js";
import { env } from "./src/config/env.js";
import { connectDB, pool } from "./src/config/db.js";

async function startServer() {
  try {
    await connectDB();
    console.log("PostgreSQL connected");
  } catch (error) {
    const reason = error.code || "connection timeout";
    console.error(
      "PostgreSQL unavailable (%s). Check DATABASE_URL and network access.",
      reason,
    );

    if (env.NODE_ENV !== "development") {
      await pool.end();
      process.exitCode = 1;
      return;
    }

    console.warn(
      "Development mode: database requests will retry on demand. Check /ready for availability.",
    );
  }

  const server = app.listen(env.PORT);
  server.once("listening", () => {
    console.log("API listening at http://localhost:%d", env.PORT);
  });

  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.on("error", async (error) => {
    console.error("Cannot listen on port %d (%s)", env.PORT, error.code);
    process.exitCode = 1;
    await pool.end();
  });

  let closing = false;
  function shutdown() {
    if (closing) return;
    closing = true;
    setTimeout(() => process.exit(1), 20000).unref();
    server.close(() => pool.end());
  }

  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
}

await startServer();

