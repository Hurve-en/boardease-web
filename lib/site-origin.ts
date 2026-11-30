import "server-only";

export function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const deployment = process.env.VERCEL_URL;
  const url = configured || (deployment && `https://${deployment}`);
  if (!url && process.env.NODE_ENV !== "production") return "http://localhost:3001";
  if (!url) throw new Error("Set NEXT_PUBLIC_SITE_URL to the public HTTPS site URL.");

  const origin = new URL(url);
  if (process.env.NODE_ENV === "production" && origin.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
  }
  return origin.origin;
}
