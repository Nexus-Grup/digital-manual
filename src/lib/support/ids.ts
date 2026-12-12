// For pages (Server Components): returns null instead of throwing, then use notFound().
// In API routes use parseId from "@/lib/companyAccess".
export function parseIdOrNull(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}
