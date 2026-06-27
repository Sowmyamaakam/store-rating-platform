import fs from "node:fs/promises";
import { pool } from "./pool.js";

async function migrate() {
  const schema = await fs.readFile(new URL("./schema.sql", import.meta.url), "utf8");
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query("DROP TABLE IF EXISTS ratings, stores, users CASCADE");
    await client.query("DROP TYPE IF EXISTS user_role");
    await client.query(schema);
    await client.query("COMMIT");
    console.log("Database schema created.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
