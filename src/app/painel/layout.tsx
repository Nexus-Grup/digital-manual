import PanelHeader from "@/_components/panel/layout/PanelHeader/PanelHeader";
import { PanelSideMenu } from "@/_components/panel/layout/PanelSideMenu/PanelSideMenu";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Toaster } from "sonner";
import ReadAloud from "@/_components/shared/ReadAloud/ReadAloud";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Painel | Manual digital", template: "%s | Painel | Manual digital" },
  robots: { index: false, follow: false },
};

export const instant = false;
export default async function UserPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  
  const user = await getCurrentUser();
  if (!user) return null;

  const memberships = await prisma.userCompany.findMany({
  where: { userId: user.id, company: { isActive: true } },
  select: { companyRole: true },
    });

  const [rows, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, title: true, message: true, read: true, createdAt: true, data: true },
    }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  const notifications = rows.map((n) => ({
    ...n,
    createdAt: n.createdAt.toISOString(),
    data: (n.data as { url?: string } | null) ?? null,
  }));

  return (
    <div className="container-global container-global--panel">
      <PanelHeader
        user={user}
        notifications={notifications}
        unreadCount={unreadCount}
      />
      <div className="container-stage">
        <PanelSideMenu role={user.systemRole} companyRoles={memberships.map((m) => m.companyRole)} />
        {children}
        <Toaster richColors position="top-right" />
      </div>
      <ReadAloud lang="pt-BR" />
    </div>
  );
}