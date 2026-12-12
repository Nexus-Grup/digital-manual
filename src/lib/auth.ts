import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { readSession } from "@/lib/session";

/**
 * Signed-in user (or null). Always checks the database, so a deactivated user (isActive = false)
 * or a session older than the last password change (sessionVersion) loses access even with a valid cookie.
 */
export const getCurrentUser = cache(async () => {
  const session = await readSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      userName: true,
      email: true,
      systemRole: true,
      isActive: true,
      mustChangePassword: true,
      sessionVersion: true,
    },
  });

  if (!user || !user.isActive || user.sessionVersion !== session.version) return null;
  const { sessionVersion: _version, ...rest } = user;
  return rest;
});
