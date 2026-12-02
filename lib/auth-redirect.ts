import type { EmailOtpType } from "@supabase/supabase-js";

// Pages an auth email link may send the user to after it is verified.
const ALLOWED_NEXT_PATHS = new Set(["/reset-password", "/dashboard"]);
export const DEFAULT_NEXT_PATH = "/reset-password";

// Placeholder origin used only to resolve `next`; it never leaves this file.
const BASE = "http://internal.invalid";

/**
 * Turns an untrusted `next` query value into a same-origin path from the allowlist.
 * Anything else (other origins, protocol-relative URLs, backslashes, control
 * characters such as a decoded %09, unknown pages) falls back to the default.
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw) return DEFAULT_NEXT_PATH;
  if (/[\u0000-\u001f\u007f\\]/.test(raw) || !raw.startsWith("/") || raw.startsWith("//")) {
    return DEFAULT_NEXT_PATH;
  }
  let url: URL;
  try {
    url = new URL(raw, BASE);
  } catch {
    return DEFAULT_NEXT_PATH;
  }
  if (url.origin !== BASE || !ALLOWED_NEXT_PATHS.has(url.pathname)) return DEFAULT_NEXT_PATH;
  return url.pathname + url.search;
}

const EMAIL_OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

export function isEmailOtpType(value: string | null | undefined): value is EmailOtpType {
  return !!value && (EMAIL_OTP_TYPES as readonly string[]).includes(value);
}
