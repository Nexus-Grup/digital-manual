import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { SUPPORT_BUCKET } from "./constants";

const SIGNED_URL_TTL_SECONDS = 60 * 60;
const MARKER = `/storage/v1/object/public/${SUPPORT_BUCKET}/`;

type Attachment = { id: number; fileName: string; fileUrl: string };

/**
 * Swaps the stored attachment URLs for signed links that expire in one hour. Works whether the bucket is
 * public or private, so the bucket can be made private without breaking old tickets.
 * Call only after the ticket access check: whoever gets the result can open the files.
 */
export async function signAttachments<T extends { attachments: Attachment[] }>(messages: T[]): Promise<T[]> {
  const paths = [...new Set(messages.flatMap((m) => m.attachments.map((a) => pathOf(a.fileUrl)).filter(Boolean)))] as string[];
  if (!paths.length) return messages;

  try {
    const { data, error } = await getSupabaseAdmin().storage.from(SUPPORT_BUCKET).createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
    if (error || !data) throw error ?? new Error("no signed URLs returned");
    const signed = new Map(data.filter((d) => d.signedUrl && d.path).map((d) => [d.path as string, d.signedUrl]));
    return messages.map((m) => ({
      ...m,
      attachments: m.attachments.map((a) => {
        const path = pathOf(a.fileUrl);
        return { ...a, fileUrl: (path && signed.get(path)) || a.fileUrl };
      }),
    }));
  } catch (error) {
    console.error("Could not sign support attachments:", error);
    return messages;
  }
}

function pathOf(url: string) {
  const i = url.indexOf(MARKER);
  return i === -1 ? null : decodeURIComponent(url.slice(i + MARKER.length));
}
