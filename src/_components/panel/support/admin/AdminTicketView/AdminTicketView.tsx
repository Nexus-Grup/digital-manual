import Link from "next/link";
import { notFound } from "next/navigation";
import { ADMIN_SUPPORT_BASE } from "@/lib/support/constants";
import { getAdminTicketDetail } from "@/lib/support/adminQueries";
import { AdminDetailsCard } from "@/_components/panel/support/admin/AdminDetailsCard/AdminDetailsCard";
import { AdminReplyForm } from "@/_components/panel/support/admin/AdminReplyForm/AdminReplyForm";
import { ManageCard } from "@/_components/panel/support/admin/ManageCard/ManageCard";
import { PriorityBadge } from "@/_components/panel/support/shared/PriorityBadge/PriorityBadge";
import { StatusBadge } from "@/_components/panel/support/shared/StatusBadge/StatusBadge";
import { TicketThread } from "@/_components/panel/support/shared/TicketThread/TicketThread";
import page from "@/_components/panel/support/shared/Support.module.css";

export async function AdminTicketView({ ticketId }: { ticketId: number }) {
  const ticket = await getAdminTicketDetail(ticketId);
  if (!ticket) notFound();

  return (
    <section className={page.page}>
      <Link href={ADMIN_SUPPORT_BASE} className={page.crumb}>← Caixa de suporte</Link>
      <div className={page.titleRow}>
        <h1 className={page.title}>{ticket.title}</h1>
        <StatusBadge status={ticket.status} audience="admin" />
        <PriorityBadge priority={ticket.priority} />
      </div>
      <div className={page.grid}>
        <div className={page.card}>
          <TicketThread messages={ticket.messages} />
          <AdminReplyForm ticketId={ticket.id} closed={ticket.status === "CLOSED"} />
        </div>
        <div className={page.side}>
          <ManageCard
            ticketId={ticket.id}
            status={ticket.status}
            priority={ticket.priority}
            assigneeName={ticket.assigneeName}
          />
          <AdminDetailsCard ticket={ticket} />
        </div>
      </div>
    </section>
  );
}
