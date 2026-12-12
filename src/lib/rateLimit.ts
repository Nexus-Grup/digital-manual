import { NextResponse } from "next/server";

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

/**
 * Fixed-window counter kept in memory: true once `key` goes over `limit` hits inside `windowMs`.
 * Per server instance, so it slows down brute force without replacing a shared store (e.g. Redis).
 */
export function isRateLimited(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

export const tooManyRequests = (message = "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.") =>
  NextResponse.json({ error: message }, { status: 429 });
