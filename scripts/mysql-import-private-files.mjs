import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import mysql from "mysql2/promise";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");

const ca = process.env.DATABASE_SSL_CA
  ? await readFile(process.env.DATABASE_SSL_CA, "utf8")
  : undefined;
const connection = await mysql.createConnection({
  uri: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: true, ...(ca ? { ca } : {}) }
      : undefined,
});
let imported = 0;
let missing = 0;
try {
  const [columns] = await connection.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema=DATABASE() AND table_name='customer_documents' AND column_name='content'`,
  );
  if (!columns.length) throw new Error("Run npm run db:mysql:upgrade-catalog first.");

  const [documents] = await connection.query(
    `SELECT id,customer_id,stored_name,size FROM customer_documents
     WHERE content IS NULL ORDER BY id`,
  );
  for (const document of documents) {
    const storedName = basename(document.stored_name);
    if (storedName !== document.stored_name) {
      missing += 1;
      continue;
    }
    try {
      const content = await readFile(
        join(process.cwd(), ".data", "documents", String(document.customer_id), storedName),
      );
      if (content.length !== Number(document.size)) {
        missing += 1;
        continue;
      }
      await connection.execute("UPDATE customer_documents SET content=? WHERE id=?", [
        content,
        document.id,
      ]);
      imported += 1;
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
        missing += 1;
        continue;
      }
      throw error;
    }
  }
  console.log(`Private documents imported: ${imported}`);
  console.log(`Private documents missing or invalid: ${missing}`);
  if (missing) process.exitCode = 2;
} finally {
  await connection.end();
}
