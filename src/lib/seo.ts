export function absolutePublicUrl(path: string) {
  const runtimeOrigin =
    typeof process !== "undefined" ? process.env["PUBLIC_APP_URL"]?.trim() : undefined;
  const existingCanonical =
    typeof document !== "undefined"
      ? document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href
      : undefined;
  const browserOrigin =
    existingCanonical || (typeof window !== "undefined" ? window.location.origin : undefined);
  const origin = runtimeOrigin || browserOrigin || "https://aaradhya-nursary.vercel.app";
  return new URL(path, origin).href;
}
