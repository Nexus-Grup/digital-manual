import { getCurrentUser } from "@/lib/auth";
import { AdminInboxView } from "@/_components/panel/support/admin/AdminInboxView/AdminInboxView";
import { UserTicketsView } from "@/_components/panel/support/user/UserTicketsView/UserTicketsView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Suporte" };

export const instant = false;
// ADMIN sees the queue of every ticket; users see their own.
export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  if (user.systemRole === "ADMIN") {
    return (
      <main id="conteudo" className="container-stage-section">
        <AdminInboxView adminId={user.id} searchParams={await searchParams} />;
      </main>
    )
  }
  return (
      <main id="conteudo" className="container-stage-section">
        <UserTicketsView userId={user.id} />;
      </main>
  )
}
