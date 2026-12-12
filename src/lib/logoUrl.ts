export const LOGO_BUCKET = "company-logos";

/**
 * True when the URL is a logo uploaded through OUR upload route (our bucket,
 * companies/ folder, uuid.ext name). Use it to validate the logoUrl sent by the client:
 * it blocks third-party URLs.
 *
 * This file does NOT import Supabase on purpose: it can be used in zod schemas
 * without creating the client during the build.
 */
export function isCompanyLogoUrl(value: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;

  const prefix = `${base}/storage/v1/object/public/${LOGO_BUCKET}/companies/`;
  if (!value.startsWith(prefix)) return false;
  return /^[0-9a-f-]{36}\.(png|jpg|svg)$/i.test(value.slice(prefix.length));
}