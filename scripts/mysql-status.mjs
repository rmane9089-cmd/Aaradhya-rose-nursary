import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";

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
try {
  const [tables] = await connection.query("SHOW TABLES");
  const [products] = await connection.query(
    `SELECT count(*) total,
     sum(case when c.slug='indoor-plants' then 1 else 0 end) indoor
     FROM products p JOIN product_categories c ON c.id=p.category_id
     WHERE p.deleted_at IS NULL`,
  );
  const tableNames = new Set(tables.map((row) => String(Object.values(row)[0])));
  const [schemaColumns] = await connection.query(
    `SELECT table_name,column_name,is_nullable FROM information_schema.columns
     WHERE table_schema=DATABASE() AND (
       (table_name='retail_orders' AND column_name='customer_id') OR
       (table_name='customer_documents' AND column_name='content') OR
       (table_name='products' AND column_name='updated_at')
     )`,
  );
  const retailCustomerColumn = schemaColumns.find(
    (row) =>
      (row.table_name ?? row.TABLE_NAME) === "retail_orders" &&
      (row.column_name ?? row.COLUMN_NAME) === "customer_id",
  );
  const documentContentColumn = schemaColumns.find(
    (row) =>
      (row.table_name ?? row.TABLE_NAME) === "customer_documents" &&
      (row.column_name ?? row.COLUMN_NAME) === "content",
  );
  const productUpdatedAtColumn = schemaColumns.find(
    (row) =>
      (row.table_name ?? row.TABLE_NAME) === "products" &&
      (row.column_name ?? row.COLUMN_NAME) === "updated_at",
  );
  const retailReady =
    tableNames.has("retail_orders") &&
    tableNames.has("retail_order_items") &&
    (retailCustomerColumn?.is_nullable ?? retailCustomerColumn?.IS_NULLABLE) === "YES";
  const retailAccountReady = tableNames.has("retail_addresses");
  const retailPasswordResetReady = tableNames.has("retail_password_reset_tokens");
  const documentStorageReady = Boolean(documentContentColumn);
  const productTimestampReady = Boolean(productUpdatedAtColumn);
  const [legacyDocuments] = documentStorageReady
    ? await connection.query("SELECT count(*) count FROM customer_documents WHERE content IS NULL")
    : [[{ count: 0 }]];
  console.log(`MySQL connected: yes`);
  console.log(`Tables: ${tables.length}`);
  console.log(`Products: ${Number(products[0]?.total || 0)}`);
  console.log(`Indoor products: ${Number(products[0]?.indoor || 0)}`);
  console.log(`Retail order schema: ${retailReady ? "ready" : "upgrade required"}`);
  console.log(`Retail address schema: ${retailAccountReady ? "ready" : "upgrade required"}`);
  console.log(
    `Retail password reset schema: ${retailPasswordResetReady ? "ready" : "upgrade required"}`,
  );
  console.log(`Product timestamp schema: ${productTimestampReady ? "ready" : "upgrade required"}`);
  console.log(`Private document storage: ${documentStorageReady ? "ready" : "upgrade required"}`);
  if (documentStorageReady)
    console.log(`Legacy documents awaiting import: ${Number(legacyDocuments[0]?.count || 0)}`);
} finally {
  await connection.end();
}
