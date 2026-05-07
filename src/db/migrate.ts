import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "./pool.js";
import { logger } from "../logger.js";

async function main() {
  const migrationsDir = path.resolve("migrations");
  const files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(migrationsDir, file), "utf8");
    logger.info({ file }, "running migration");
    await pool.query(sql);
  }

  await pool.end();
}

main().catch((error) => {
  logger.error({ error }, "migration failed");
  process.exit(1);
});
