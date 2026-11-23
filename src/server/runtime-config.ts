export function getPublicAppUrl() {
  const configured = process.env["PUBLIC_APP_URL"]?.trim();
  const vercelHost =
    process.env["VERCEL_PROJECT_PRODUCTION_URL"]?.trim() || process.env["VERCEL_URL"]?.trim();
  const candidate = configured || (vercelHost ? `https://${vercelHost}` : "http://127.0.0.1:8080");
  const url = new URL(candidate);
  if (process.env["NODE_ENV"] === "production" && url.protocol !== "https:")
    throw new Error("PUBLIC_APP_URL must use HTTPS in production.");
  return url.origin;
}
