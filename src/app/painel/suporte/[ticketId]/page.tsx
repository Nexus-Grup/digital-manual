import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { parseIdOrNull } from "@/lib/support/ids";
import { AdminTicketView } from "@/_components/panel/support/admin/AdminTicketView/AdminTicketView";
import { UserTicketView } from "@/_components/panel/support/user/UserTicketView/UserTicketView";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chamado de suporte" };

export const instant = false;
// ADMIN opens any ticket (with internal notes); users only their own.
export default async function TicketPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const id = parseIdOrNull((await params).ticketId);
  if (!id) notFound();

  if (user.systemRole === "ADMIN") return ( <main id="conteudo" className="container-stage-section"><AdminTicketView ticketId={id} />;</main>)
  return (
    <main id="conteudo" className="container-stage-section">
      <UserTicketView userId={user.id} ticketId={id} />;
    </main>
  )
}
