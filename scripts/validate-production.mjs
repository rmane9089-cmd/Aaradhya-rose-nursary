const errors = [];
const value = (name) => process.env[name]?.trim() || "";
const placeholder = (input) =>
  !input || /replace-me|example\.com|your-|localhost|127\.0\.0\.1/i.test(input);

const databaseUrl = value("DATABASE_URL");
const databaseFields = ["MYSQL_APP_HOST", "MYSQL_APP_USER", "MYSQL_APP_PASSWORD", "MYSQL_DATABASE"];
const configuredDatabaseFields = databaseFields.filter((name) => value(name));
if (configuredDatabaseFields.length && configuredDatabaseFields.length !== databaseFields.length) {
  errors.push(
    "MYSQL_APP_HOST, MYSQL_APP_USER, MYSQL_APP_PASSWORD and MYSQL_DATABASE must all be configured together.",
  );
} else if (configuredDatabaseFields.length === databaseFields.length) {
  const databaseHost = value("MYSQL_APP_HOST");
  const localDatabaseHost = ["localhost", "127.0.0.1", "[::1]"].includes(databaseHost);
  if (databaseFields.some((name) => /replace-me|your-/i.test(value(name))))
    errors.push("MYSQL_APP_* database values must not contain placeholders.");
  if (!localDatabaseHost && value("DATABASE_SSL") !== "true")
    errors.push("DATABASE_SSL must be true for a remote production database.");
} else {
  try {
    const parsed = new URL(databaseUrl);
    const localDatabaseHost = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
    if (
      parsed.protocol !== "mysql:" ||
      !parsed.username ||
      !parsed.password ||
      !parsed.pathname.slice(1) ||
      /replace-me|your-/i.test(databaseUrl)
    )
      errors.push("DATABASE_URL must be a non-placeholder MySQL URL.");
    if (!localDatabaseHost && value("DATABASE_SSL") !== "true")
      errors.push("DATABASE_SSL must be true for a remote production database.");
  } catch {
    errors.push("Configure either a valid DATABASE_URL or all MYSQL_APP_* database fields.");
  }
}

const publicHost = value("PUBLIC_APP_URL") || value("VERCEL_PROJECT_PRODUCTION_URL");
try {
  const publicUrl = new URL(publicHost.startsWith("http") ? publicHost : `https://${publicHost}`);
  if (publicUrl.protocol !== "https:" || placeholder(publicUrl.href))
    errors.push("PUBLIC_APP_URL must be a non-placeholder HTTPS URL.");
} catch {
  errors.push("PUBLIC_APP_URL must be a valid HTTPS URL.");
}

for (const name of ["PASSWORD_RESET_WEBHOOK_URL", "PASSWORD_RESET_WEBHOOK_SECRET"]) {
  if (placeholder(value(name))) errors.push(`${name} must be configured for production.`);
}
if (value("PASSWORD_RESET_WEBHOOK_SECRET") && value("PASSWORD_RESET_WEBHOOK_SECRET").length < 24)
  errors.push("PASSWORD_RESET_WEBHOOK_SECRET must contain at least 24 characters.");
try {
  if (new URL(value("PASSWORD_RESET_WEBHOOK_URL")).protocol !== "https:")
    errors.push("PASSWORD_RESET_WEBHOOK_URL must use HTTPS.");
} catch {
  // The required-value error above is sufficient.
}

const adminEmail = value("ADMIN_EMAIL");
const adminPassword = value("ADMIN_PASSWORD");
if (adminEmail || adminPassword) {
  if (!adminEmail || !adminPassword)
    errors.push("ADMIN_EMAIL and ADMIN_PASSWORD must be configured together.");
  else {
    if (placeholder(adminEmail) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail))
      errors.push("ADMIN_EMAIL must be a valid non-placeholder email address.");
    if (
      placeholder(adminPassword) ||
      adminPassword.length < 16 ||
      !/[a-z]/.test(adminPassword) ||
      !/[A-Z]/.test(adminPassword) ||
      !/[0-9]/.test(adminPassword)
    )
      errors.push(
        "ADMIN_PASSWORD must contain at least 16 characters with upper-case, lower-case and numeric characters.",
      );
  }
}
if (value("MYSQL_ADMIN_PASSWORD"))
  errors.push("MYSQL_ADMIN_PASSWORD must not be present in the production runtime environment.");

const upiId = value("UPI_ID");
if (upiId && !/^[A-Za-z0-9._-]{2,}@[A-Za-z0-9.-]{2,}$/.test(upiId))
  errors.push("UPI_ID must be a valid merchant UPI address when configured.");
const gstNumber = value("BUSINESS_GST_NUMBER").toUpperCase();
if (gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(gstNumber))
  errors.push("BUSINESS_GST_NUMBER must be a valid GSTIN when configured.");

if (errors.length) {
  console.error("Production configuration is incomplete:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Production configuration validation passed.");
}
