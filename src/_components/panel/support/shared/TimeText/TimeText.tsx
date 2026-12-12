"use client";
import { formatDateTime, formatRelative } from "@/lib/support/format";

// Formats in the browser (user's time zone); suppressHydrationWarning avoids the server/client mismatch.
export function TimeText({ iso, relative = false }: { iso: string; relative?: boolean }) {
  return (
    <time dateTime={iso} title={formatDateTime(iso)} suppressHydrationWarning>
      {relative ? formatRelative(iso) : formatDateTime(iso)}
    </time>
  );
}
