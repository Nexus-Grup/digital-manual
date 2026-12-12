import type { TicketMessageView } from "@/lib/support/types";
import { TimeText } from "@/_components/panel/support/shared/TimeText/TimeText";
import styles from "./TicketThread.module.css";

const initials = (name: string) =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

// Used in the user panel (no internal notes) and in the admin panel (notes in yellow).
export function TicketThread({ messages }: { messages: TicketMessageView[] }) {
  return (
    <ol className={styles.list}>
      {messages.map((m) => (
        <li
          key={m.id}
          className={[styles.msg, m.fromSupport ? styles.support : "", m.isInternal ? styles.internal : ""].join(" ")}
        >
          <span className={styles.avatar} aria-hidden="true">{initials(m.authorName)}</span>
          <div className={styles.body}>
            <div className={styles.meta}>
              <strong>{m.authorName}</strong> · <TimeText iso={m.createdAt} />
              {m.isInternal && <span className={styles.tag}> · Nota interna, só a equipe vê</span>}
            </div>
            <div className={styles.bubble}>{m.body}</div>
            {m.attachments.length > 0 && (
              <ul className={styles.files}>
                {m.attachments.map((a) => (
                  <li key={a.id}>
                    <a href={a.fileUrl} target="_blank" rel="noopener noreferrer">{a.fileName}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
