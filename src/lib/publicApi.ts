import { NextResponse } from "next/server";
import { clientIp, isRateLimited } from "@/lib/rateLimit";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
};

const CACHE = "public, max-age=60, s-maxage=300, stale-while-revalidate=600";

export const publicJson = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { ...CORS_HEADERS, "Cache-Control": status === 200 ? CACHE : "no-store" } });

export const publicMarkdown = (text: string, status = 200) =>
  new NextResponse(text, {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": status === 200 ? CACHE : "no-store" },
  });

export const preflight = () => new NextResponse(null, { status: 204, headers: CORS_HEADERS });

/** Markdown when asked with ?format=md (or ?format=markdown) or an Accept header that prefers text/markdown. */
export function wantsMarkdown(req: Request) {
  const format = new URL(req.url).searchParams.get("format")?.toLowerCase();
  if (format) return format === "md" || format === "markdown";
  return /text\/markdown/.test(req.headers.get("accept") ?? "");
}

/** 120 requests per minute per IP for the public data endpoints. */
export const publicRateLimited = (req: Request, scope: string) => isRateLimited(`${scope}:${clientIp(req)}`, 120, 60_000);
