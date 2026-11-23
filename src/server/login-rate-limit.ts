import { createHash } from "node:crypto";
import { getRequestIP } from "@tanstack/react-start/server";
import { db } from "./db";

const digest = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 32);

function requestIp() {
  const trustProxy = process.env["VERCEL"] === "1" || process.env["TRUST_PROXY"] === "true";
  return getRequestIP({ xForwardedFor: trustProxy }) || "unknown";
}

function keys(actor: "admin" | "customer" | "retail", identifier: string) {
  const normalized = identifier.trim().toLowerCase();
  const ip = requestIp();
  const account = `account:${actor}:${digest(normalized)}`;
  const source = `source:${digest(ip)}`;
  return { account, source, combination: `combo:${actor}:${digest(`${normalized}:${ip}`)}` };
}

export async function enforceRequestRateLimit(
  scope: string,
  subject: string,
  options: {
    source: number;
    subject: number;
    combination: number;
    windowMinutes: number;
  },
) {
  const ip = requestIp();
  const normalizedScope = scope.trim().toLowerCase();
  const normalizedSubject = subject.trim().toLowerCase();
  const windowMinutes = Math.max(1, Math.min(1440, Math.trunc(options.windowMinutes)));
  const rateKeys = [
    [`rate:${digest(`${normalizedScope}:source:${ip}`)}`, options.source],
    [`rate:${digest(`${normalizedScope}:subject:${normalizedSubject}`)}`, options.subject],
    [
      `rate:${digest(`${normalizedScope}:combination:${normalizedSubject}:${ip}`)}`,
      options.combination,
    ],
  ] as const;

  await db
    .prepare(
      "DELETE FROM login_attempts WHERE attempted_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)",
    )
    .run();
  for (const [key, limit] of rateKeys) {
    const recent = await db
      .prepare(
        `SELECT count(*) count FROM login_attempts
         WHERE identifier=? AND attempted_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${windowMinutes} MINUTE)`,
      )
      .get<{ count: number }>(key);
    if (Number(recent?.count || 0) >= limit)
      throw new Error("Too many requests. Please wait and try again.");
  }
  for (const [key] of rateKeys)
    await db.prepare("INSERT INTO login_attempts(identifier) VALUES (?)").run(key);
}

export async function recordLoginAttempt(
  actor: "admin" | "customer" | "retail",
  identifier: string,
) {
  const attemptKeys = keys(actor, identifier);
  await db
    .prepare(
      "DELETE FROM login_attempts WHERE attempted_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)",
    )
    .run();
  const limits = [
    [attemptKeys.combination, 8],
    [attemptKeys.source, 25],
    [attemptKeys.account, 50],
  ] as const;
  for (const [key, limit] of limits) {
    const recent = await db
      .prepare(
        `SELECT count(*) count FROM login_attempts
         WHERE identifier=? AND attempted_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE)`,
      )
      .get<{ count: number }>(key);
    if (Number(recent?.count || 0) >= limit)
      throw new Error("Too many login attempts. Please try again in 15 minutes.");
  }
  for (const key of Object.values(attemptKeys))
    await db.prepare("INSERT INTO login_attempts(identifier) VALUES (?)").run(key);
  return attemptKeys;
}

export async function clearSuccessfulLogin(attemptKeys: ReturnType<typeof keys>) {
  await db
    .prepare("DELETE FROM login_attempts WHERE identifier IN (?,?)")
    .run(attemptKeys.account, attemptKeys.combination);
}
