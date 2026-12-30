import "dotenv/config";
import { db } from "../../config/db.js";
import { runSeeds } from "../seed.js";

async function main() {
  try {
    console.log("Starting database seeding...");
    await db.transaction(runSeeds);
    console.log("Database seeding completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed", error.cause?.code);
    process.exit(1);
  }
}

main();
