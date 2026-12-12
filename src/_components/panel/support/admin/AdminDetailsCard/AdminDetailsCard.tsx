import { CATEGORY_LABEL } from "@/lib/support/constants";
import { formatDate } from "@/lib/support/format";
import type { AdminTicketDetailView } from "@/lib/support/types";
import page from "@/_components/panel/support/shared/Support.module.css";
import styles from "@/_components/panel/support/admin/shared/AdminTicket.module.css";

export function AdminDetailsCard({ ticket }: { ticket: AdminTicketDetailView }) {
  return (
    <aside className={page.card}>
      <h2 className={page.cardTitle}>Detalhes</h2>
      <dl className={styles.list}>
        <div>
          <dt>Solicitante</dt>
          <dd>
            {ticket.requester.name}
            <span className={styles.sub}>{ticket.requester.email}</span>
          </dd>
        </div>
        {ticket.product && <div><dt>Produto</dt><dd>{ticket.product}</dd></div>}
        {ticket.brand && <div><dt>Marca</dt><dd>{ticket.brand}</dd></div>}
        {ticket.company && <div><dt>Empresa</dt><dd>{ticket.company}</dd></div>}
        <div><dt>Categoria</dt><dd>{CATEGORY_LABEL[ticket.category]}</dd></div>
        <div><dt>Aberto em</dt><dd>{formatDate(ticket.createdAt)}</dd></div>
      </dl>
    </aside>
  );
}
