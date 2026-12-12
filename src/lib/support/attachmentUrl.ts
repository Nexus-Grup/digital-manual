import { SUPPORT_BUCKET } from "./constants";

/**
 * True when the URL is an attachment uploaded through OUR /api/support/uploads route
 * (our bucket, support/ folder, uuid.ext name). Same pattern as logoUrl.ts:
 * it does not import Supabase, so it can be used in zod schemas.
 */
export function isSupportAttachmentUrl(value: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;

  const prefix = `${base}/storage/v1/object/public/${SUPPORT_BUCKET}/support/`;
  if (!value.startsWith(prefix)) return false;
  return /^[0-9a-f-]{36}\.(png|jpg|pdf)$/i.test(value.slice(prefix.length));
}
