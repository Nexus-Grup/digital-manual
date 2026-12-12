export const PRODUCT_BUCKET = 'product-media';

const FILE_RE = /^(\d+)\/[0-9a-f-]{36}(-[a-z0-9._-]{1,60})?\.(png|jpg|webp|mp3|wav|ogg|pdf|glb)$/i;

/** True when the URL is a file uploaded through OUR upload route (no third-party URLs). */
export function isProductMediaUrl(value: string, productId?: number) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  const prefix = `${base}/storage/v1/object/public/${PRODUCT_BUCKET}/products/`;
  if (!value.startsWith(prefix)) return false;
  const m = FILE_RE.exec(value.slice(prefix.length));
  if (!m) return false;
  return productId === undefined || Number(m[1]) === productId;
}
