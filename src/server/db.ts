import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import mysql, {
  type PoolConnection,
  type PoolOptions,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";
import { bundledProducts as retailProducts } from "@/data/catalog";

/* eslint-disable @typescript-eslint/no-explicit-any -- mysql2 parameter and dynamic row boundary */

const isStaticFrontendBuild = process.env["STATIC_FRONTEND_BUILD"] === "true";
const databaseUrl = isStaticFrontendBuild
  ? undefined
  : process.env["DATABASE_URL"]?.trim() || undefined;
const databaseFields = isStaticFrontendBuild
  ? undefined
  : {
      host: process.env["MYSQL_APP_HOST"]?.trim(),
      port: Number(process.env["MYSQL_APP_PORT"]?.trim() || "3306"),
      user: process.env["MYSQL_APP_USER"]?.trim(),
      password: process.env["MYSQL_APP_PASSWORD"],
      database: process.env["MYSQL_DATABASE"]?.trim(),
    };
const hasDatabaseFields = Boolean(
  databaseFields?.host &&
  Number.isInteger(databaseFields.port) &&
  databaseFields.port > 0 &&
  databaseFields.user &&
  databaseFields.password &&
  databaseFields.database,
);
const databaseCaPath = process.env["DATABASE_SSL_CA"];
const databaseCa = databaseCaPath ? readFileSync(databaseCaPath, "utf8") : undefined;
export const isDatabaseConfigured = Boolean(databaseUrl || hasDatabaseFields);

const databaseConfigurationError = () =>
  new Error("This service is temporarily unavailable. Please try again later.");

const connectionOptions: PoolOptions | null = hasDatabaseFields
  ? {
      host: databaseFields!.host!,
      port: databaseFields!.port,
      user: databaseFields!.user!,
      password: databaseFields!.password!,
      database: databaseFields!.database!,
    }
  : databaseUrl
    ? { uri: databaseUrl }
    : null;
const pool = connectionOptions
  ? mysql.createPool({
      ...connectionOptions,
      ...(process.env["DATABASE_SSL"] === "true"
        ? { ssl: { rejectUnauthorized: true, ...(databaseCa ? { ca: databaseCa } : {}) } }
        : {}),
      connectionLimit: 10,
      waitForConnections: true,
      queueLimit: 0,
      enableKeepAlive: true,
      decimalNumbers: true,
    })
  : null;
const transactionConnection = new AsyncLocalStorage<PoolConnection>();
const executor = () => {
  const connection = transactionConnection.getStore();
  if (connection) return connection;
  if (!pool) throw databaseConfigurationError();
  return pool;
};

async function queryRows<T>(sql: string, params: any[]) {
  if (!pool) throw databaseConfigurationError();
  await databaseReady;
  const [rows] = await executor().execute<RowDataPacket[]>(sql, params);
  return rows as T[];
}

async function execute(sql: string, params: any[]) {
  if (!pool) throw databaseConfigurationError();
  await databaseReady;
  const [result] = await executor().execute<ResultSetHeader>(sql, params);
  return {
    insertId: Number(result.insertId),
    affectedRows: result.affectedRows,
    changes: result.affectedRows,
    lastInsertRowid: Number(result.insertId),
  };
}

export const db = {
  prepare(sql: string) {
    return {
      async get<T = Record<string, any>>(...params: any[]) {
        return (await queryRows<T>(sql, params))[0];
      },
      async all<T = Record<string, any>>(...params: any[]) {
        return queryRows<T>(sql, params);
      },
      async run(...params: any[]) {
        return execute(sql, params);
      },
    };
  },
  transaction<TArgs extends unknown[], TResult>(callback: (...args: TArgs) => Promise<TResult>) {
    return async (...args: TArgs) => {
      if (!pool) throw databaseConfigurationError();
      await databaseReady;
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const result = await transactionConnection.run(connection, () => callback(...args));
        await connection.commit();
        return result;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    };
  },
};

async function initializeDatabase() {
  if (!pool) return;
  await pool.execute(
    "INSERT IGNORE INTO system_settings(key_name,value) VALUES ('gst_rate','18'),('delivery_charges','0')",
  );
  const [paymentMethodRows] = await pool.execute<RowDataPacket[]>(
    `SELECT COLUMN_TYPE column_type FROM information_schema.columns
     WHERE table_schema=DATABASE() AND table_name='retail_orders' AND column_name='payment_method'`,
  );
  if (
    paymentMethodRows.length > 0 &&
    !String(paymentMethodRows[0]?.["column_type"] || "").includes("razorpay")
  )
    await pool.execute(
      "ALTER TABLE retail_orders MODIFY payment_method ENUM('upi','razorpay','cod') NOT NULL",
    );
  await pool.execute(`CREATE TABLE IF NOT EXISTS retail_payment_transactions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, retail_order_id BIGINT UNSIGNED NOT NULL,
    provider VARCHAR(40) NOT NULL, provider_order_id VARCHAR(100) NOT NULL,
    provider_payment_id VARCHAR(100) NULL, amount DECIMAL(12,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'INR', status VARCHAR(40) NOT NULL DEFAULT 'created',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id), UNIQUE KEY uq_payment_provider_order (provider,provider_order_id),
    UNIQUE KEY uq_payment_provider_payment (provider,provider_payment_id),
    KEY idx_payment_retail_order (retail_order_id),
    CONSTRAINT fk_payment_retail_order FOREIGN KEY (retail_order_id) REFERENCES retail_orders(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [metadataRows] = await connection.execute<RowDataPacket[]>(
      "SELECT value FROM system_settings WHERE key_name='catalog_metadata_v2'",
    );
    const populateMetadata = metadataRows.length === 0;
    const categoryMetadata = new Map<
      string,
      { description: string; image: string; sortOrder: number }
    >();
    for (const product of retailProducts) {
      if (categoryMetadata.has(product.categorySlug)) continue;
      categoryMetadata.set(product.categorySlug, {
        description: `Shop ${product.category} from our nursery catalogue.`,
        image: product.image,
        sortOrder: categoryMetadata.size + 1,
      });
    }
    for (const product of retailProducts) {
      const category = categoryMetadata.get(product.categorySlug)!;
      await connection.execute(
        `INSERT IGNORE INTO product_categories(name,slug,description,image,sort_order)
         VALUES (?,?,?,?,?)`,
        [
          product.category,
          product.categorySlug,
          category.description,
          category.image,
          category.sortOrder,
        ],
      );
      const [categoryRows] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM product_categories WHERE slug=?",
        [product.categorySlug],
      );
      const categoryId = Number(categoryRows[0]?.["id"]);
      await connection.execute(
        `INSERT IGNORE INTO products(source_id,slug,sku,name,category_id,description,image,retail_price,mrp,wholesale_price,minimum_quantity,stock,active,featured,is_new,wholesale_enabled,botanical,sunlight,water_requirement,size_label,pot_size,pot_type,placement,pet_safe,difficulty,rating,review_count,care_instructions,product_groups)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          product.id,
          product.slug,
          product.id,
          product.name,
          categoryId,
          product.description,
          product.image,
          product.price,
          product.mrp,
          product.wholesalePrice,
          product.moq,
          product.inStock ? 500 : 0,
          1,
          product.groups.includes("bestsellers") ? 1 : 0,
          product.isNew || product.groups.includes("new") ? 1 : 0,
          product.wholesale === false ? 0 : 1,
          product.botanical,
          product.sunlight,
          product.water,
          product.size,
          product.potSize,
          product.potType,
          product.placement,
          product.petSafe ? 1 : 0,
          product.difficulty,
          product.rating,
          product.reviews,
          JSON.stringify(product.care),
          JSON.stringify(product.groups),
        ],
      );
      if (populateMetadata) {
        await connection.execute(
          `UPDATE products SET mrp=?,is_new=?,wholesale_enabled=?,botanical=?,sunlight=?,water_requirement=?,size_label=?,pot_size=?,pot_type=?,placement=?,pet_safe=?,difficulty=?,rating=?,review_count=?,care_instructions=?,product_groups=? WHERE source_id=?`,
          [
            product.mrp,
            product.isNew || product.groups.includes("new") ? 1 : 0,
            product.wholesale === false ? 0 : 1,
            product.botanical,
            product.sunlight,
            product.water,
            product.size,
            product.potSize,
            product.potType,
            product.placement,
            product.petSafe ? 1 : 0,
            product.difficulty,
            product.rating,
            product.reviews,
            JSON.stringify(product.care),
            JSON.stringify(product.groups),
            product.id,
          ],
        );
      }
      await connection.execute(
        `UPDATE products SET mrp=IF(mrp=0,?,mrp),botanical=COALESCE(botanical,?),care_instructions=COALESCE(care_instructions,?),product_groups=COALESCE(product_groups,?) WHERE source_id=?`,
        [
          product.mrp,
          product.botanical,
          JSON.stringify(product.care),
          JSON.stringify(product.groups),
          product.id,
        ],
      );
      const [productRows] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM products WHERE source_id=? OR slug=? LIMIT 1",
        [product.id, product.slug],
      );
      const productId = Number(productRows[0]?.["id"]);
      if (!productId) continue;
      const [imageRows] = await connection.execute<RowDataPacket[]>(
        "SELECT count(*) count FROM product_images WHERE product_id=?",
        [productId],
      );
      if (Number(imageRows[0]?.["count"]) === 0) {
        for (const [index, image] of product.gallery.entries()) {
          await connection.execute(
            "INSERT INTO product_images(product_id,path,sort_order) VALUES (?,?,?)",
            [productId, image, index],
          );
        }
      }
    }
    await connection.execute(
      "UPDATE products SET active=0 WHERE slug IN ('bulk-landscaping-sapling-pack','lemon-fruit-plant')",
    );
    if (populateMetadata)
      await connection.execute(
        "INSERT INTO system_settings(key_name,value) VALUES ('catalog_metadata_v2','complete')",
      );
    const adminEmail = process.env["ADMIN_EMAIL"]?.trim().toLowerCase();
    const adminPassword = process.env["ADMIN_PASSWORD"];
    if (adminEmail || adminPassword) {
      if (!adminEmail || !adminPassword)
        throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured together.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail))
        throw new Error("ADMIN_EMAIL must be a valid email address.");
      if (
        adminPassword.length < 16 ||
        !/[a-z]/.test(adminPassword) ||
        !/[A-Z]/.test(adminPassword) ||
        !/[0-9]/.test(adminPassword)
      )
        throw new Error(
          "ADMIN_PASSWORD must contain at least 16 characters with upper-case, lower-case and numeric characters.",
        );
      const [adminRows] = await connection.execute<RowDataPacket[]>(
        "SELECT count(*) count FROM admin_users",
      );
      if (Number(adminRows[0]?.["count"]) === 0) {
        const salt = randomBytes(16).toString("hex");
        const passwordHash = `${salt}:${scryptSync(adminPassword, salt, 64).toString("hex")}`;
        await connection.execute(
          "INSERT IGNORE INTO admin_users(email,name,password_hash) VALUES (?,?,?)",
          [adminEmail, "Aaradhya Administrator", passwordHash],
        );
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

const databaseReady = initializeDatabase();

export type SessionActor = { actorType: "admin" | "customer" | "retail"; actorId: number };
