import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { LOGO_BUCKET } from "@/lib/logoUrl";

export { LOGO_BUCKET } from "@/lib/logoUrl";

let client: SupabaseClient | null = null;

/**
 * Service-role client = full access. Server only, never with NEXT_PUBLIC_.
 * Created lazily so `next build` does not break when the environment
 * variables are not available while routes are collected.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY precisam estar definidas."
      );
    }

    client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return client;
}

/**
 * Deletes a logo from Storage given the public URL saved in the database.
 * Use it when a company's logo is replaced or removed.
 */
export async function deleteCompanyLogo(publicUrl: string | null | undefined) {
  if (!publicUrl) return;

  const marker = `/storage/v1/object/public/${LOGO_BUCKET}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return;

  const objectPath = decodeURIComponent(
    publicUrl.slice(index + marker.length).split("?")[0]
  );
  await getSupabaseAdmin().storage.from(LOGO_BUCKET).remove([objectPath]);
}