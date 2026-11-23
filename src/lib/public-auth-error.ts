const safeAuthenticationMessages = new Set([
  "Invalid credentials.",
  "Invalid email, mobile number, or password.",
  "Too many login attempts. Please try again in 15 minutes.",
  "Too many requests. Please wait and try again.",
  "Your account is suspended. Please contact support.",
  "Your B2B account is currently under verification.",
  "Your B2B registration was not approved. Please contact our support team.",
  "Your B2B account is suspended. Please contact support.",
  "Password reset is temporarily unavailable. Please contact support.",
  "This password reset link is invalid or has expired.",
  "Passwords do not match",
]);

export function publicAuthenticationError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message.trim() : "";
  return safeAuthenticationMessages.has(message) ? message : fallback;
}
