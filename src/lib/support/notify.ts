import { SUPPORT_BASE } from "./constants";

// Notification for the ticket owner (uses the Notification model).
export const ticketNotification = (userId: number, ticketId: number, title: string, message: string) => ({
  userId,
  type: "INFO" as const,
  title,
  message,
  data: { url: `${SUPPORT_BASE}/${ticketId}` },
});
