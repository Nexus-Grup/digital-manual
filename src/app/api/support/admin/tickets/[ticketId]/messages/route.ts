import { NextResponse } from "next/server";
import type { TicketStatus } from "@prisma/client";
import { HttpError, handleError, parseId, readBody } from "@/lib/companyAccess";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/support/access";
import { ticketNotification } from "@/lib/support/notify";
import { adminMessageInput } from "@/lib/support/schemas";

type Ctx = { params: Promise<{ ticketId: string }> };

// Public reply or internal note.
// Public reply: notifies the user, updates "Updated", the first admin to reply becomes the assignee
// and the ticket moves to "Awaiting user" (or "Resolved" with resolve=true).
export async function POST(req: Request, { params }: Ctx) {
  try {
    const admin = await requireAdmin();
    const id = parseId((await params).ticketId);
    const { body, attachments, isInternal, resolve } = await readBody(req, adminMessageInput);

    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: { status: true, assigneeId: true, title: true, createdById: true },
    });
    if (!ticket) throw new HttpError(404, "Chamado não encontrado");
    if (ticket.status === "CLOSED" && !isInternal)
      throw new HttpError(409, "Este chamado está fechado. Você ainda pode adicionar notas internas");

    const now = new Date();
    const nextStatus: TicketStatus | undefined = isInternal
      ? undefined
      : resolve
        ? "RESOLVED"
        : ticket.status === "OPEN" || ticket.status === "IN_PROGRESS"
          ? "AWAITING_USER"
          : undefined;

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.ticketMessage.create({
        data: { ticketId: id, authorId: admin.id, body, isInternal, attachments: { create: attachments } },
        select: { id: true },
      });
      if (!isInternal) {
        await tx.ticket.update({
          where: { id },
          data: {
            lastMessageAt: now,
            ...(ticket.assigneeId === null ? { assigneeId: admin.id } : {}),
            ...(nextStatus ? { status: nextStatus, resolvedAt: nextStatus === "RESOLVED" ? now : null } : {}),
          },
        });
        await tx.notification.create({
          data: ticketNotification(
            ticket.createdById,
            id,
            resolve ? "Seu chamado foi resolvido" : "Nova resposta no seu chamado",
            `O suporte respondeu ao chamado "${ticket.title}".`,
          ),
        });
      }
      return created;
    });
    return NextResponse.json({ id: message.id }, { status: 201 });
  } catch (e) {
    return handleError(e);
  }
}
