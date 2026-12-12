import { createServerFn } from "@tanstack/react-start";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import {
  clearSuccessfulLogin,
  enforceRequestRateLimit,
  recordLoginAttempt,
} from "./login-rate-limit";
import {
  createSession,
  getSession,
  hashPassword,
  logout,
  requireRetailCustomer,
  verifyPassword,
} from "./auth";
import { getPublicAppUrl } from "./runtime-config";
import {
  captureRazorpayPayment,
  createRazorpayOrder,
  getRazorpayKeyId,
  getRazorpayPayment,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "./razorpay";

type RetailSessionUser = {
  id: number;
  full_name: string;
  email: string;
  mobile: string;
  status: string;
  created_at: string;
  last_login_at: string | null;
};

async function retailOrderSchemaReady() {
  const [tables, customerColumn] = await Promise.all([
    db
      .prepare(
        `SELECT count(*) count FROM information_schema.tables
         WHERE table_schema=DATABASE() AND table_name IN ('retail_orders','retail_order_items')`,
      )
      .get<{ count: number }>(),
    db
      .prepare(
        `SELECT IS_NULLABLE nullable FROM information_schema.columns
         WHERE table_schema=DATABASE() AND table_name='retail_orders' AND column_name='customer_id'`,
      )
      .get<{ nullable: "YES" | "NO" }>(),
  ]);
  return Number(tables?.count || 0) === 2 && customerColumn?.nullable === "YES";
}

async function retailAddressSchemaReady() {
  const row = await db
    .prepare(
      `SELECT count(*) count FROM information_schema.tables
       WHERE table_schema=DATABASE() AND table_name='retail_addresses'`,
    )
    .get<{ count: number }>();
  return Number(row?.count || 0) === 1;
}

const credentialsSchema = z.object({
  identifier: z.string().trim().min(3).max(150),
  password: z.string().min(1).max(128),
  remember: z.boolean().default(false),
});

export const registerRetailCustomer = createServerFn({ method: "POST" })
  .validator(
    z
      .object({
        fullName: z.string().trim().min(2).max(120),
        mobile: z
          .string()
          .trim()
          .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number."),
        email: z.string().trim().email().max(150),
        password: z.string().min(8).max(128),
        confirmPassword: z.string().max(128),
      })
      .refine((value) => value.password === value.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      }),
  )
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    await enforceRequestRateLimit("retail-register", email, {
      source: 10,
      subject: 5,
      combination: 3,
      windowMinutes: 60,
    });
    const duplicate = await db
      .prepare("SELECT id FROM retail_customers WHERE lower(email)=? OR mobile=?")
      .get(email, data.mobile);
    if (duplicate) throw new Error("An account with this email or mobile already exists.");

    const result = await db
      .prepare(
        "INSERT INTO retail_customers(full_name,mobile,email,password_hash) VALUES (?,?,?,?)",
      )
      .run(data.fullName, data.mobile, email, hashPassword(data.password));
    const customerId = Number(result.lastInsertRowid);
    await db
      .prepare(
        "INSERT INTO notifications(type,message,entity_type,entity_id) VALUES ('retail_registration',?,'retail_customer',?)",
      )
      .run(`New retail customer: ${data.fullName}`, customerId);
    await createSession("retail", customerId, false);
    return { ok: true };
  });

export const loginRetailCustomer = createServerFn({ method: "POST" })
  .validator(credentialsSchema)
  .handler(async ({ data }) => {
    const identifier = data.identifier.toLowerCase();
    const attemptKeys = await recordLoginAttempt("retail", identifier);

    const customer = (await db
      .prepare(
        "SELECT id,password_hash,status FROM retail_customers WHERE lower(email)=? OR mobile=?",
      )
      .get(identifier, data.identifier)) as
      { id: number; password_hash: string; status: string } | undefined;
    if (!customer || !verifyPassword(data.password, customer.password_hash))
      throw new Error("Invalid email, mobile number, or password.");
    if (customer.status !== "active")
      throw new Error("Your account is suspended. Please contact support.");

    await db
      .prepare(
        "UPDATE retail_customers SET last_login_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",
      )
      .run(customer.id);
    await clearSuccessfulLogin(attemptKeys);
    await createSession("retail", customer.id, data.remember);
    return { ok: true };
  });

export const requestRetailPasswordReset = createServerFn({ method: "POST" })
  .validator(z.object({ identifier: z.string().trim().min(3).max(150) }))
  .handler(async ({ data }) => {
    await enforceRequestRateLimit("retail-password-reset", data.identifier, {
      source: 8,
      subject: 5,
      combination: 3,
      windowMinutes: 60,
    });
    const webhook = process.env["PASSWORD_RESET_WEBHOOK_URL"]?.trim();
    const webhookSecret = process.env["PASSWORD_RESET_WEBHOOK_SECRET"]?.trim();
    if (process.env["NODE_ENV"] === "production" && (!webhook || !webhookSecret))
      throw new Error("Password reset is temporarily unavailable. Please contact support.");

    const customer = await db
      .prepare(
        "SELECT id,email,full_name FROM retail_customers WHERE lower(email)=lower(?) OR mobile=?",
      )
      .get<{ id: number; email: string; full_name: string }>(data.identifier, data.identifier);
    if (!customer) return { ok: true };

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await db
      .prepare(
        "UPDATE retail_password_reset_tokens SET used_at=CURRENT_TIMESTAMP WHERE customer_id=? AND used_at IS NULL",
      )
      .run(customer.id);
    await db
      .prepare(
        "INSERT INTO retail_password_reset_tokens(customer_id,token_hash,expires_at) VALUES (?,?,?)",
      )
      .run(customer.id, tokenHash, new Date(Date.now() + 30 * 60 * 1000));

    const resetUrl = `${getPublicAppUrl()}/reset-password?token=${token}`;
    if (webhook) {
      try {
        const response = await fetch(webhook, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(webhookSecret ? { authorization: `Bearer ${webhookSecret}` } : {}),
          },
          body: JSON.stringify({
            to: customer.email,
            name: customer.full_name,
            resetUrl,
            accountType: "retail",
          }),
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) throw new Error(`Password reset webhook returned ${response.status}.`);
      } catch (error) {
        await db
          .prepare(
            "UPDATE retail_password_reset_tokens SET used_at=CURRENT_TIMESTAMP WHERE token_hash=?",
          )
          .run(tokenHash);
        console.error("Retail password reset delivery failed.", error);
        throw new Error("Password reset is temporarily unavailable. Please contact support.");
      }
    }
    return { ok: true };
  });

export const resetRetailPassword = createServerFn({ method: "POST" })
  .validator(
    z
      .object({
        token: z.string().length(64),
        password: z.string().min(8).max(128),
        confirmPassword: z.string().max(128),
      })
      .refine((value) => value.password === value.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      }),
  )
  .handler(async ({ data }) => {
    const tokenHash = createHash("sha256").update(data.token).digest("hex");
    const reset = await db
      .prepare(
        `SELECT id,customer_id FROM retail_password_reset_tokens
         WHERE token_hash=? AND used_at IS NULL AND expires_at>CURRENT_TIMESTAMP`,
      )
      .get<{ id: number; customer_id: number }>(tokenHash);
    if (!reset) throw new Error("This password reset link is invalid or has expired.");

    await db.transaction(async () => {
      await db
        .prepare(
          "UPDATE retail_customers SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        )
        .run(hashPassword(data.password), reset.customer_id);
      await db
        .prepare("UPDATE retail_password_reset_tokens SET used_at=CURRENT_TIMESTAMP WHERE id=?")
        .run(reset.id);
      await db
        .prepare("DELETE FROM sessions WHERE actor_type='retail' AND actor_id=?")
        .run(reset.customer_id);
    })();
    return { ok: true };
  });

export const getRetailSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = await getSession();
  if (!session || session.actorType !== "retail") return null;
  const customer = (await db
    .prepare(
      "SELECT id,full_name,email,mobile,status,created_at,last_login_at FROM retail_customers WHERE id=? AND status='active'",
    )
    .get(session.actorId)) as RetailSessionUser | undefined;
  return customer ? { actorType: "retail" as const, user: customer } : null;
});

export const logoutRetailCustomer = createServerFn({ method: "POST" }).handler(async () => {
  const session = await getSession();
  if (session?.actorType === "retail") await logout();
  return { ok: true };
});

export const getRetailAccount = createServerFn({ method: "GET" }).handler(async () => {
  const user = await requireRetailCustomer();
  const [ordersReady, addressesReady] = await Promise.all([
    retailOrderSchemaReady(),
    retailAddressSchemaReady(),
  ]);
  const orders = ordersReady
    ? await db
        .prepare("SELECT * FROM retail_orders WHERE customer_id=? ORDER BY id DESC")
        .all(user.id)
    : [];
  const items = ordersReady
    ? await db
        .prepare(
          `SELECT i.* FROM retail_order_items i
           JOIN retail_orders o ON o.id=i.order_id WHERE o.customer_id=? ORDER BY i.order_id DESC,i.id`,
        )
        .all(user.id)
    : [];
  const addresses = addressesReady
    ? await db
        .prepare(
          "SELECT * FROM retail_addresses WHERE customer_id=? ORDER BY is_default DESC,id DESC",
        )
        .all(user.id)
    : [];
  return { user, orders, items, addresses };
});

const addressSchema = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().trim().min(1).max(60),
  recipientName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number."),
  addressLine: z.string().trim().min(8).max(1000),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pinCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code."),
  isDefault: z.boolean().default(false),
});

export const saveRetailAddress = createServerFn({ method: "POST" })
  .validator(addressSchema)
  .handler(async ({ data }) => {
    const customer = await requireRetailCustomer();
    if (!(await retailAddressSchemaReady()))
      throw new Error("Address management is being configured.");
    return db.transaction(async () => {
      const existing = data.id
        ? await db
            .prepare("SELECT id FROM retail_addresses WHERE id=? AND customer_id=?")
            .get(data.id, customer.id)
        : null;
      if (data.id && !existing) throw new Error("Address not found.");
      const count = await db
        .prepare("SELECT count(*) count FROM retail_addresses WHERE customer_id=?")
        .get<{ count: number }>(customer.id);
      const makeDefault = data.isDefault || Number(count?.count || 0) === 0;
      if (makeDefault)
        await db
          .prepare("UPDATE retail_addresses SET is_default=0 WHERE customer_id=?")
          .run(customer.id);
      if (data.id) {
        await db
          .prepare(
            `UPDATE retail_addresses SET label=?,recipient_name=?,mobile=?,address_line=?,city=?,state=?,pin_code=?,is_default=?
             WHERE id=? AND customer_id=?`,
          )
          .run(
            data.label,
            data.recipientName,
            data.mobile,
            data.addressLine,
            data.city,
            data.state,
            data.pinCode,
            makeDefault ? 1 : 0,
            data.id,
            customer.id,
          );
      } else {
        await db
          .prepare(
            `INSERT INTO retail_addresses(customer_id,label,recipient_name,mobile,address_line,city,state,pin_code,is_default)
             VALUES (?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            customer.id,
            data.label,
            data.recipientName,
            data.mobile,
            data.addressLine,
            data.city,
            data.state,
            data.pinCode,
            makeDefault ? 1 : 0,
          );
      }
      return { ok: true };
    })();
  });

export const deleteRetailAddress = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const customer = await requireRetailCustomer();
    return db.transaction(async () => {
      const row = await db
        .prepare("SELECT is_default FROM retail_addresses WHERE id=? AND customer_id=?")
        .get<{ is_default: number }>(data.id, customer.id);
      if (!row) throw new Error("Address not found.");
      await db
        .prepare("DELETE FROM retail_addresses WHERE id=? AND customer_id=?")
        .run(data.id, customer.id);
      if (row.is_default)
        await db
          .prepare(
            `UPDATE retail_addresses SET is_default=1 WHERE id=(
               SELECT id FROM (SELECT id FROM retail_addresses WHERE customer_id=? ORDER BY id DESC LIMIT 1) latest
             )`,
          )
          .run(customer.id);
      return { ok: true };
    })();
  });

export const updateRetailProfile = createServerFn({ method: "POST" })
  .validator(
    z.object({
      fullName: z.string().trim().min(2).max(120),
      mobile: z
        .string()
        .trim()
        .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number."),
      email: z.string().trim().email().max(190),
    }),
  )
  .handler(async ({ data }) => {
    const customer = await requireRetailCustomer();
    const email = data.email.toLowerCase();
    const duplicate = await db
      .prepare(
        "SELECT id FROM retail_customers WHERE id<>? AND (lower(email)=? OR mobile=?) LIMIT 1",
      )
      .get(customer.id, email, data.mobile);
    if (duplicate) throw new Error("That email address or mobile number is already in use.");
    await db
      .prepare(
        `UPDATE retail_customers SET full_name=?,mobile=?,email=?,updated_at=CURRENT_TIMESTAMP
         WHERE id=?`,
      )
      .run(data.fullName, data.mobile, email, customer.id);
    return { ok: true };
  });

export const changeRetailPassword = createServerFn({ method: "POST" })
  .validator(
    z
      .object({
        currentPassword: z.string().min(1).max(128),
        password: z.string().min(8).max(128),
        confirmPassword: z.string().max(128),
      })
      .refine((value) => value.password === value.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      }),
  )
  .handler(async ({ data }) => {
    const customer = await requireRetailCustomer();
    const row = await db
      .prepare("SELECT password_hash FROM retail_customers WHERE id=?")
      .get<{ password_hash: string }>(customer.id);
    if (!row || !verifyPassword(data.currentPassword, row.password_hash))
      throw new Error("Your current password is incorrect.");
    if (data.currentPassword === data.password)
      throw new Error("Choose a new password that is different from your current password.");
    await db
      .prepare(
        "UPDATE retail_customers SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
      )
      .run(hashPassword(data.password), customer.id);
    await db
      .prepare("DELETE FROM sessions WHERE actor_type='retail' AND actor_id=?")
      .run(customer.id);
    await logout();
    return { ok: true };
  });

export const getCheckoutConfiguration = createServerFn({ method: "GET" }).handler(async () => {
  const session = await getSession();
  const defaultAddress =
    session?.actorType === "retail" && (await retailAddressSchemaReady())
      ? await db
          .prepare(
            `SELECT recipient_name,mobile,address_line,city,state,pin_code FROM retail_addresses
             WHERE customer_id=? ORDER BY is_default DESC,id DESC LIMIT 1`,
          )
          .get(session.actorId)
      : null;
  return {
    upiAvailable: Boolean(process.env["UPI_ID"]?.trim()),
    razorpayAvailable: isRazorpayConfigured(),
    orderSchemaReady: await retailOrderSchemaReady(),
    defaultAddress,
  };
});

export const trackRetailOrder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      orderNumber: z.string().trim().toUpperCase().min(6).max(80),
      mobile: z
        .string()
        .trim()
        .regex(/^[6-9][0-9]{9}$/),
    }),
  )
  .handler(async ({ data }) => {
    await enforceRequestRateLimit("track-order", data.orderNumber, {
      source: 30,
      subject: 10,
      combination: 6,
      windowMinutes: 15,
    });
    if (!(await retailOrderSchemaReady()))
      throw new Error("Order tracking is being configured. Please contact the nursery.");
    const order = await db
      .prepare(
        `SELECT order_number,status,payment_status,shipping_method,grand_total,created_at,updated_at
         FROM retail_orders WHERE order_number=? AND mobile=? LIMIT 1`,
      )
      .get<{
        order_number: string;
        status: string;
        payment_status: string;
        shipping_method: string;
        grand_total: number;
        created_at: string;
        updated_at: string;
      }>(data.orderNumber, data.mobile);
    return order ?? null;
  });

const orderSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number."),
  email: z.string().trim().email().max(190),
  gstNumber: z.string().trim().max(30).optional().default(""),
  billingAddress: z.string().trim().min(8).max(1000),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pinCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit PIN code."),
  notes: z.string().trim().max(1000).optional().default(""),
  shippingMethod: z.enum(["standard", "express"]),
  paymentMethod: z.enum(["upi", "razorpay", "cod"]),
  lines: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(190),
        qty: z.number().int().min(1).max(99),
        size: z.string().trim().min(1).max(80),
        pot: z.string().trim().min(1).max(100),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(100),
});

type OrderRow = {
  id: number;
  slug: string;
  sku: string;
  name: string;
  category_id: number;
  retail_price: number;
  stock: number;
};
type OfferRow = {
  id: number;
  offer_type: "percentage" | "fixed" | "buy_x_get_percentage";
  discount_value: number;
  buy_quantity: number;
  reward_quantity: number;
  category_id: number | null;
};

const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export const createRetailOrder = createServerFn({ method: "POST" })
  .validator(orderSchema)
  .handler(async ({ data }) => {
    const session = await getSession();
    const customerId = session?.actorType === "retail" ? session.actorId : null;
    await enforceRequestRateLimit(
      "retail-order",
      customerId === null ? `${data.email}:${data.mobile}` : `customer:${customerId}`,
      { source: 15, subject: 5, combination: 4, windowMinutes: 60 },
    );
    if (!(await retailOrderSchemaReady()))
      throw new Error(
        "Ordering is being configured. Please contact the nursery or try again shortly.",
      );
    const upiId = process.env["UPI_ID"]?.trim();
    if (data.paymentMethod === "upi" && !upiId)
      throw new Error("UPI is temporarily unavailable. Please choose Cash on Delivery.");
    if (data.paymentMethod === "razorpay" && !isRazorpayConfigured())
      throw new Error("Online payment is temporarily unavailable. Please choose Cash on Delivery.");

    if (customerId === null) {
      const recentGuestOrders = await db
        .prepare(
          `SELECT count(*) count FROM retail_orders
           WHERE (mobile=? OR lower(email)=?)
           AND created_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 HOUR)`,
        )
        .get<{ count: number }>(data.mobile, data.email.toLowerCase());
      if (Number(recentGuestOrders?.count || 0) >= 3)
        throw new Error("Too many recent orders for these details. Please contact the nursery.");
    }

    const localOrder = await db.transaction(async () => {
      const uniqueSlugs = [...new Set(data.lines.map((line) => line.slug))];
      const placeholders = uniqueSlugs.map(() => "?").join(",");
      const products = await db
        .prepare(
          `SELECT id,slug,sku,name,category_id,retail_price,stock FROM products
           WHERE slug IN (${placeholders}) AND active=1 AND deleted_at IS NULL FOR UPDATE`,
        )
        .all<OrderRow>(...uniqueSlugs);
      const productMap = new Map(products.map((product) => [product.slug, product]));
      if (products.length !== uniqueSlugs.length)
        throw new Error("One or more cart products are no longer available.");

      const offers = await db
        .prepare(
          `SELECT * FROM offers WHERE active=1
           AND (starts_at IS NULL OR starts_at<=CURRENT_TIMESTAMP)
           AND (ends_at IS NULL OR ends_at>=CURRENT_TIMESTAMP) ORDER BY id DESC`,
        )
        .all<OfferRow>();
      const offerProducts = await db
        .prepare("SELECT offer_id,product_id FROM offer_products")
        .all<{ offer_id: number; product_id: number }>();
      const selectedProducts = new Map<number, Set<number>>();
      for (const selected of offerProducts) {
        const ids = selectedProducts.get(Number(selected.offer_id)) ?? new Set<number>();
        ids.add(Number(selected.product_id));
        selectedProducts.set(Number(selected.offer_id), ids);
      }
      const offerFor = (product: OrderRow) =>
        offers.find((offer) => {
          const selected = selectedProducts.get(Number(offer.id));
          if (selected?.size) return selected.has(Number(product.id));
          return !offer.category_id || Number(offer.category_id) === Number(product.category_id);
        });

      const pricedLines = data.lines.map((line) => {
        const product = productMap.get(line.slug)!;
        if (product.stock < line.qty)
          throw new Error(`${product.name} does not have enough stock.`);
        const offer = offerFor(product);
        let unitPrice = Number(product.retail_price);
        if (offer?.offer_type === "percentage")
          unitPrice = Math.max(0, unitPrice * (1 - Number(offer.discount_value) / 100));
        if (offer?.offer_type === "fixed")
          unitPrice = Math.max(0, unitPrice - Number(offer.discount_value));
        return { line, product, offer, unitPrice: roundMoney(unitPrice) };
      });

      const subtotal = roundMoney(
        pricedLines.reduce(
          (sum, item) => sum + Number(item.product.retail_price) * item.line.qty,
          0,
        ),
      );
      let discountTotal = roundMoney(
        pricedLines.reduce(
          (sum, item) => sum + (Number(item.product.retail_price) - item.unitPrice) * item.line.qty,
          0,
        ),
      );
      const groupedBuyOffers = new Map<number, typeof pricedLines>();
      for (const item of pricedLines) {
        if (item.offer?.offer_type !== "buy_x_get_percentage") continue;
        const group = groupedBuyOffers.get(item.offer.id) ?? [];
        group.push(item);
        groupedBuyOffers.set(item.offer.id, group);
      }
      for (const group of groupedBuyOffers.values()) {
        const offer = group[0]!.offer!;
        const buy = Math.max(1, Number(offer.buy_quantity));
        const reward = Math.max(1, Number(offer.reward_quantity));
        const totalUnits = group.reduce((sum, item) => sum + item.line.qty, 0);
        let discountedUnits = Math.floor(totalUnits / (buy + reward)) * reward;
        for (const item of [...group].sort(
          (a, b) => Number(a.product.retail_price) - Number(b.product.retail_price),
        )) {
          const units = Math.min(discountedUnits, item.line.qty);
          discountedUnits -= units;
          discountTotal +=
            units * Number(item.product.retail_price) * (Number(offer.discount_value) / 100);
        }
      }
      discountTotal = roundMoney(discountTotal);
      const discountedSubtotal = roundMoney(Math.max(0, subtotal - discountTotal));
      const shippingTotal =
        data.shippingMethod === "express" ? 149 : discountedSubtotal >= 999 ? 0 : 79;
      const grandTotal = roundMoney(discountedSubtotal + shippingTotal);
      const orderNumber = `AR-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(4).toString("hex").toUpperCase()}`;
      const isPrepaid = data.paymentMethod === "upi" || data.paymentMethod === "razorpay";
      const status = isPrepaid ? "payment_pending" : "placed";
      const paymentStatus = isPrepaid ? "pending" : "cod";
      const result = await db
        .prepare(
          `INSERT INTO retail_orders(customer_id,order_number,status,payment_method,payment_status,
           shipping_method,full_name,mobile,email,gst_number,billing_address,city,state,pin_code,
           order_notes,subtotal,discount_total,shipping_total,grand_total)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        )
        .run(
          customerId,
          orderNumber,
          status,
          data.paymentMethod,
          paymentStatus,
          data.shippingMethod,
          data.fullName,
          data.mobile,
          data.email.toLowerCase(),
          data.gstNumber || null,
          data.billingAddress,
          data.city,
          data.state,
          data.pinCode,
          data.notes || null,
          subtotal,
          discountTotal,
          shippingTotal,
          grandTotal,
        );
      for (const item of pricedLines) {
        await db
          .prepare(
            `INSERT INTO retail_order_items(order_id,product_id,product_name,sku,product_slug,
             size_label,pot_type,quantity,unit_price,line_total) VALUES (?,?,?,?,?,?,?,?,?,?)`,
          )
          .run(
            result.lastInsertRowid,
            item.product.id,
            item.product.name,
            item.product.sku,
            item.product.slug,
            item.line.size,
            item.line.pot,
            item.line.qty,
            item.unitPrice,
            roundMoney(item.unitPrice * item.line.qty),
          );
        const updated = await db
          .prepare("UPDATE products SET stock=stock-? WHERE id=? AND stock>=?")
          .run(item.line.qty, item.product.id, item.line.qty);
        if (updated.changes !== 1)
          throw new Error(`${item.product.name} stock changed. Please retry.`);
      }
      await db
        .prepare(
          "INSERT INTO notifications(type,message,entity_type,entity_id) VALUES ('retail_order',?,'retail_order',?)",
        )
        .run(`New retail order ${orderNumber}`, result.lastInsertRowid);

      const upiUrl =
        data.paymentMethod === "upi" && upiId
          ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Aaradhya Rose Nursery")}&am=${grandTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent(orderNumber)}`
          : null;
      return {
        ok: true,
        orderId: Number(result.lastInsertRowid),
        orderNumber,
        grandTotal,
        status,
        paymentMethod: data.paymentMethod,
        upiUrl,
      };
    })();

    if (data.paymentMethod !== "razorpay") return localOrder;

    try {
      const amountPaise = Math.round(localOrder.grandTotal * 100);
      const providerOrder = await createRazorpayOrder({
        amountPaise,
        receipt: localOrder.orderNumber,
        localOrderId: localOrder.orderId,
      });
      if (
        providerOrder.amount !== amountPaise ||
        providerOrder.currency !== "INR" ||
        providerOrder.receipt !== localOrder.orderNumber
      )
        throw new Error("The payment provider returned an invalid order.");
      await db
        .prepare(
          `INSERT INTO retail_payment_transactions
           (retail_order_id,provider,provider_order_id,amount,currency,status)
           VALUES (?,'razorpay',?,?,?,'created')`,
        )
        .run(localOrder.orderId, providerOrder.id, localOrder.grandTotal, providerOrder.currency);
      return {
        ...localOrder,
        razorpay: {
          keyId: getRazorpayKeyId(),
          orderId: providerOrder.id,
          amount: providerOrder.amount,
          currency: providerOrder.currency,
          customer: { name: data.fullName, email: data.email, mobile: data.mobile },
        },
      };
    } catch (error) {
      await db.transaction(async () => {
        await db
          .prepare(
            `UPDATE products p JOIN retail_order_items i ON i.product_id=p.id
             SET p.stock=p.stock+i.quantity WHERE i.order_id=?`,
          )
          .run(localOrder.orderId);
        await db
          .prepare(
            `UPDATE retail_orders SET status='cancelled',payment_status='failed'
             WHERE id=? AND status='payment_pending' AND payment_status='pending'`,
          )
          .run(localOrder.orderId);
      })();
      throw error;
    }
  });

const razorpayVerificationSchema = z.object({
  localOrderId: z.number().int().positive(),
  razorpayOrderId: z.string().trim().min(6).max(100),
  razorpayPaymentId: z.string().trim().min(6).max(100),
  razorpaySignature: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{64}$/),
});

export const verifyRetailRazorpayPayment = createServerFn({ method: "POST" })
  .validator(razorpayVerificationSchema)
  .handler(async ({ data }) => {
    await enforceRequestRateLimit("razorpay-verify", data.razorpayPaymentId, {
      source: 30,
      subject: 8,
      combination: 6,
      windowMinutes: 15,
    });
    if (
      !verifyRazorpaySignature({
        orderId: data.razorpayOrderId,
        paymentId: data.razorpayPaymentId,
        signature: data.razorpaySignature,
      })
    )
      throw new Error("Payment verification failed. Please contact the nursery before retrying.");

    const paymentRow = await db
      .prepare(
        `SELECT p.id,p.retail_order_id,p.provider_order_id,p.amount,p.currency,p.status,
                o.order_number,o.payment_status
         FROM retail_payment_transactions p JOIN retail_orders o ON o.id=p.retail_order_id
         WHERE p.provider='razorpay' AND p.retail_order_id=? AND p.provider_order_id=? LIMIT 1`,
      )
      .get<{
        id: number;
        retail_order_id: number;
        provider_order_id: string;
        amount: number;
        currency: string;
        status: string;
        order_number: string;
        payment_status: string;
      }>(data.localOrderId, data.razorpayOrderId);
    if (!paymentRow) throw new Error("Payment order was not found.");
    if (paymentRow.payment_status === "paid")
      return { ok: true, orderNumber: paymentRow.order_number, status: "placed" };

    const amountPaise = Math.round(Number(paymentRow.amount) * 100);
    let providerPayment = await getRazorpayPayment(data.razorpayPaymentId);
    if (
      providerPayment.order_id !== paymentRow.provider_order_id ||
      providerPayment.amount !== amountPaise ||
      providerPayment.currency !== paymentRow.currency
    )
      throw new Error("Payment details do not match this order.");
    if (providerPayment.status === "authorized")
      providerPayment = await captureRazorpayPayment(data.razorpayPaymentId, amountPaise);
    if (providerPayment.status !== "captured")
      throw new Error("Payment has not been captured. Please retry or contact the nursery.");

    await db.transaction(async () => {
      await db
        .prepare(
          `UPDATE retail_payment_transactions
           SET provider_payment_id=?,status='captured',updated_at=CURRENT_TIMESTAMP
           WHERE id=? AND provider_payment_id IS NULL`,
        )
        .run(data.razorpayPaymentId, paymentRow.id);
      await db
        .prepare(
          `UPDATE retail_orders SET status='placed',payment_status='paid',updated_at=CURRENT_TIMESTAMP
           WHERE id=? AND payment_status='pending'`,
        )
        .run(paymentRow.retail_order_id);
      await db
        .prepare(
          "INSERT INTO notifications(type,message,entity_type,entity_id) VALUES ('payment_received',?,'retail_order',?)",
        )
        .run(`Payment received for ${paymentRow.order_number}`, paymentRow.retail_order_id);
    })();
    return { ok: true, orderNumber: paymentRow.order_number, status: "placed" };
  });
