import "server-only";
import { createHmac, randomInt } from "crypto";

export const CODE_TTL_MS = 10 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_ATTEMPTS = 5;

export function generateCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

/** The code is never stored in plain text: only its HMAC. */
export function hashCode(code: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(code).digest("hex");
}
